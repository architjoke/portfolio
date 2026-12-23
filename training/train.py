"""SetFit-style supervised contrastive tuning. Fit the downstream head after quantization."""
from common import WORK, examples, convert
from export_onnx import prune, CHECKPOINT
from pathlib import Path
import os
import random
import time
import torch
import torch.nn.functional as F
from sentence_transformers.util import cos_sim

REV = "e8f8c211226b894fcb81acc59f3b34ba3efd5f42"


def base_path():
    if os.getenv("ARC_BASE"):
        return Path(os.environ["ARC_BASE"])
    from huggingface_hub import snapshot_download
    return Path(snapshot_download("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
                                  revision=REV, allow_patterns=["config.json", "tokenizer*.json",
                                  "special_tokens_map.json", "model.safetensors"], local_dir=WORK/"base"))


def train():
    start = time.time()
    rng = random.Random(42)
    torch.manual_seed(42)
    torch.set_num_threads(6)
    rows, _ = examples()
    texts = convert([r["text"] for r in rows])
    if os.getenv("ARC_CONTINUE"):  # a copy of the last checkpoint, to train further with its vocabulary
        from transformers import AutoModel, AutoTokenizer
        model, tokenizer = AutoModel.from_pretrained(os.environ["ARC_CONTINUE"], attn_implementation="eager"), AutoTokenizer.from_pretrained(CHECKPOINT)
    else:
        model, tokenizer = prune(base_path(), texts)
    labels = sorted({r["intent"] for r in rows})
    y = torch.tensor([labels.index(r["intent"]) for r in rows])
    by_class = [torch.where(y == i)[0].tolist() for i in range(len(labels))]
    inputs = tokenizer(texts, return_tensors="pt", padding=True, truncation=True, max_length=40)
    mask = inputs["attention_mask"]
    # The frozen prefix is deterministic. Cache it once so CPU training only
    # recomputes the last four MiniLM blocks for each new pairing.
    frozen = model.encoder.layer[:8]
    tuned = model.encoder.layer[8:]
    model.eval()
    def run(layers, x, m):
        bias = (1.0 - m[:, None, None, :].float()) * -10000.0
        for block in layers:
            x = block(x, attention_mask=bias)[0]
        return x
    with torch.no_grad():
        states = torch.cat([run(frozen, model.embeddings(ids), m)
                            for ids, m in zip(inputs["input_ids"].split(64), mask.split(64))])
    print("Cached", states.shape, round(time.time()-start), "s", flush=True)
    tuned.train()
    opt = torch.optim.AdamW(tuned.parameters(), lr=3e-5)
    epochs, steps = int(os.getenv("ARC_EPOCHS", 5)), 50
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=3e-5, total_steps=epochs*steps, pct_start=.12)
    for epoch in range(epochs):
        losses = []
        for step in range(steps):
            # Each anchor has two same-intent positives. All other intents in
            # the batch are negatives, including the other off-topic kinds.
            idx = [i for group in rng.sample(by_class, 28) for i in rng.sample(group, 3)]
            m = mask[idx]
            length = m.sum(1).max().item()
            m = m[:, :length]
            x = run(tuned, states[idx, :length], m)
            z = (x * m.unsqueeze(-1)).sum(1) / m.sum(1, keepdim=True)
            scores = cos_sim(z, z) / .06
            same = (y[idx, None] == y[idx][None, :]).fill_diagonal_(False)
            scores = scores.masked_fill(torch.eye(len(idx), dtype=torch.bool), -1e4)
            loss = -F.log_softmax(scores, 1)[same].mean()
            opt.zero_grad()
            loss.backward()
            torch.nn.utils.clip_grad_norm_(tuned.parameters(), 1.)
            opt.step()
            sched.step()
            losses.append(loss.item())
        print(f"Epoch {epoch+1} loss {sum(losses)/steps:.4f}, elapsed {time.time()-start:.1f}s", flush=True)
    model.save_pretrained(CHECKPOINT)


if __name__ == "__main__":
    train()
