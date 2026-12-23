"""Hands the four quotations in record/quotations.json to the original check of boundry-review, with bx as the subject.
   python3 experiments/quotations.py <checkout of boundry-review> <checkout of bx>"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(sys.argv[1]) / "src"))
from boundry_review.assessment import verify_evidence
from boundry_review.library import load_library
from boundry_review.targets import resolve
std = load_library().standard
target = resolve(sys.argv[2], Path("/nonexistent")); f = Path(__file__).parent.parent / "record/quotations.json"; record = json.loads(f.read_text())
for q in record["quotations"]:
    kept, why = verify_evidence({"kind": "source", "locator": q["at"], "excerpt": q["quotation"]}, target, std)
    q["result"] = kept["provenance"] if kept else why
f.write_text(json.dumps(record, indent=1, ensure_ascii=False) + "\n")
print(json.dumps([[q["at"], q["result"]] for q in record["quotations"]], indent=1))
