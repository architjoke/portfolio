"""Vocabulary selection before fitting, then a single-file int8 export."""
from common import WORK, TARGET, write, read
import re
import shutil

CHECKPOINT = WORK / "tuned"


def prune(base, texts):
    from transformers import AutoModel, AutoTokenizer
    import torch
    tok = AutoTokenizer.from_pretrained(base)
    model = AutoModel.from_pretrained(base, attn_implementation="eager")
    raw = read(base / "tokenizer.json")
    vocab = raw["model"]["vocab"]
    keep = set(tok.all_special_ids)
    for ids in tok(texts)["input_ids"]:
        keep.update(ids)
    # Preserve character coverage and frequent subwords for unseen words in both scripts.
    for i, (word, _) in enumerate(vocab):
        if re.fullmatch(r"▁?[a-zA-Z0-9\u0900-\u097f'#+.-]+", word) and (len(word) <= 2 or len(keep) < 9600):
            keep.add(i)
    ids = sorted(keep)
    raw["model"]["vocab"] = [vocab[i] for i in ids]
    for item in raw["added_tokens"]:
        item["id"] = ids.index(item["id"])
    raw["model"]["unk_id"] = ids.index(raw["model"]["unk_id"])
    write(CHECKPOINT / "tokenizer.json", raw)
    for name in ["tokenizer_config.json", "special_tokens_map.json"]:
        shutil.copyfile(base / name, CHECKPOINT / name)
    small = AutoTokenizer.from_pretrained(CHECKPOINT)
    assert small.vocab_size == len(ids)
    model.set_input_embeddings(torch.nn.Embedding.from_pretrained(
        model.get_input_embeddings().weight.detach()[ids].clone(), freeze=True, padding_idx=small.pad_token_id))
    model.config.vocab_size = len(ids)
    model.config.pad_token_id = small.pad_token_id
    print("Retained", len(ids), "tokens", flush=True)
    return model, small


def export():
    import torch
    import onnx
    from transformers import AutoModel
    from onnxruntime.quantization import quantize_dynamic, QuantType
    model = AutoModel.from_pretrained(CHECKPOINT, attn_implementation="eager").eval()
    class Encoder(torch.nn.Module):
        def forward(self, input_ids, attention_mask, token_type_ids):
            return self.encoder(input_ids, attention_mask, token_type_ids).last_hidden_state

    wrapper = Encoder()
    wrapper.encoder = model
    x = torch.ones((2, 7), dtype=torch.long)
    names = ["input_ids", "attention_mask", "token_type_ids"]
    full = WORK / "model.onnx"
    torch.onnx.export(wrapper.eval(), (x, x, x*0), str(full), opset_version=17,
                      input_names=names, output_names=["last_hidden_state"], dynamo=False,
                      dynamic_axes={name: {0: "batch", 1: "sequence"} for name in names+["last_hidden_state"]})
    out = TARGET / "onnx/model_quantized.onnx"
    out.parent.mkdir(parents=True, exist_ok=True)
    quantize_dynamic(str(full), str(out), weight_type=QuantType.QInt8,
                     op_types_to_quantize=["MatMul", "Gather"], per_channel=True)
    onnx.checker.check_model(str(out))
    for name in ["config.json", "tokenizer_config.json", "tokenizer.json", "special_tokens_map.json"]:
        shutil.copyfile(CHECKPOINT / name, TARGET / name)
    size = sum(p.stat().st_size for p in TARGET.rglob("*") if p.is_file())
    print("Model bytes including tokenizer:", size)
    if size > 30_000_000:
        raise SystemExit("Size limit exceeded. Staged only.")


if __name__ == "__main__":
    export()
