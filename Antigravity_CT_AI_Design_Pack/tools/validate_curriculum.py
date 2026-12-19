#!/usr/bin/env python3
"""Check source-aligned curricular arithmetic, identifiers and synthetic fixtures.
Design pack validation only; not a website or proof of educational effectiveness.
Standard library, no dependency installs or network.
"""
import json
from pathlib import Path
from fractions import Fraction
from collections import Counter
from math import dist
ROOT = Path(__file__).resolve().parents[1]
def read(path): return json.loads((ROOT/path).read_text(encoding="utf-8"))
data = read("content/curriculum-map.json")
schema = read("schemas/curriculum.schema.json")
engines = set(schema["$defs"]["mission"]["properties"]["engine"]["enum"])
expected = {
3: [(1,12,1,8),(1,13,9,16),(2,13,17,24),(2,12,25,32)],
4: [(1,13,1,8),(1,12,9,16),(2,13,17,24),(2,12,25,32)],
5: [(1,19,1,8),(1,19,9,16),(2,19,17,24),(2,18,25,32)],
6: [(1,18,1,8),(1,20,9,16),(2,15,17,22),(2,22,23,32)]}
expected_missions={3:16,4:16,5:13,6:14}
ids=set(); all_units=set(); n=0; used=set()
def cover(span):
    a,b=span
    assert 1<=a<=b<=32, span
    return list(range(a,b+1))
def valid_fields(record, key):
    contract=schema["$defs"][key]
    assert set(record)==set(contract["required"]), (key,set(record)^set(contract["required"]))
    for k,v in record.items():
        if contract["properties"][k].get("type")=="string": assert isinstance(v,str) and v.strip(),k
assert [g["grade"] for g in data["grades"]]==[3,4,5,6]
for g in data["grades"]:
    valid_fields(g,"grade")
    grade=g["grade"]; hours=50 if grade<5 else 75; ratio=Fraction(1,5) if grade<5 else Fraction(1,2)
    assert g["annualHours"]==hours and Fraction(str(g["pluggedRatio"]))==ratio and g["weeks"]==32
    assert len(g["units"])==4
    grade_weeks=[]; plugged=unplugged=0; terms=Counter(); total_m=0
    for idx,u in enumerate(g["units"],1):
        valid_fields(u,"unit")
        assert u["id"]==f"{grade}.{idx}" and u["id"] not in all_units
        all_units.add(u["id"])
        assert (u["term"],u["hours"],*u["weeks"])==expected[grade][idx-1]
        terms[u["term"]]+=u["hours"]; grade_weeks.extend(cover(u["weeks"]))
        assert u["pluggedMinutes"]==u["hours"]*60*ratio
        assert u["unpluggedMinutes"]==u["hours"]*60*(1-ratio)
        m_weeks=[]; mp=mu=0
        for j,m in enumerate(u["missions"],1):
            valid_fields(m,"mission")
            assert m["id"]==f"G{grade}-U{idx}-M{j}" and m["id"] not in ids
            ids.add(m["id"]); total_m+=1; n+=1
            assert m["engine"] in engines; used.add(m["engine"])
            assert isinstance(m["teacherReviewRequired"],bool)
            assert m["completionMode"]=="objective-check-plus-artifact"
            assert m["interactiveWorksheet"].startswith("Record/produce in-app:")
            m_weeks.extend(cover(m["weeks"]))
            assert m["pluggedMinutes"]>0 and m["unpluggedMinutes"]>0
            assert m["totalMinutes"]==m["pluggedMinutes"]+m["unpluggedMinutes"]
            mp+=m["pluggedMinutes"]; mu+=m["unpluggedMinutes"]
        assert m_weeks==cover(u["weeks"]),u["id"]
        assert (mp,mu)==(u["pluggedMinutes"],u["unpluggedMinutes"])
        plugged+=mp; unplugged+=mu
    assert grade_weeks==list(range(1,33))
    assert terms==({1:25,2:25} if grade<5 else {1:38,2:37})
    assert plugged+unplugged==hours*60 and plugged==hours*60*ratio
    assert total_m==expected_missions[grade]
    print(f"Grade {grade}: 32 weeks, {total_m} mission blocks, 4 units, {hours}h; {plugged/60:g}h digital / {unplugged/60:g}h unplugged")
assert n==59 and len(all_units)==16 and len(ids)==59
assert used==engines, (engines-used,used-engines)
example=read("content/mission-example.json"); assert example["missionId"] in ids
qids=[q["id"] for q in example["worksheet"]]
assert len(qids)==len(set(qids))
for key in ["objectiveTaskIds","requiredArtifactIds"]:
    assert set(example["completion"][key])<=set(qids)
f=read("content/sample-classifier.json")
assert not {x["id"] for x in f["train"]}&{x["id"] for x in f["test"]}
assert all(len(r["x"])==len(f["features"]) and all(0<=v<=1 for v in r["x"]) for r in f["train"]+f["test"])
def predictor(features):
    near=sorted(f["train"],key=lambda r:(dist(features,r["x"]),r["id"]))[:f["k"]]
    c=Counter(r["label"] for r in near)
    return sorted(c,key=lambda k:(-c[k],k))[0]
pred=[predictor(r["x"]) for r in f["test"]]
assert pred==f["expectedPredictions"],pred
correct=sum(p==r["label"] for p,r in zip(pred,f["test"]))
assert correct==2
print(f"Classifier fixture: {correct}/{len(pred)} predictions correct as expected (synthetic fixture only)")
print(f"PASS: 4 grades, 16 units, 59 IDs, 24 engines, week coverage, time allocation, worksheet mappings and sample fixtures.")
