#!/usr/bin/env python3
"""
从 UC Berkeley LMArena 官方 HuggingFace 数据集 (lmarena-ai/leaderboard-dataset)
同步最新多维度模型排行榜，并同时输出：
  - data/leaderboard.json   （供静态站点 fetch 读取）
  - js/leaderboard-data.js  （供本地双击 file:// 打开时无缝兜底）
仅依赖 Python 标准库，零外部依赖。
"""

import json
import os
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_OUT = os.path.join(BASE_DIR, "data", "leaderboard.json")
JS_OUT = os.path.join(BASE_DIR, "js", "leaderboard-data.js")

DATASET = "lmarena-ai/leaderboard-dataset"
API_URL = "https://datasets-server.huggingface.co/rows"

CATEGORIES = [
    {
        "key": "text",
        "config": "text",
        "label": "综合对话",
        "metric": "Elo",
        "metric_type": "elo",
        "limit": 20,
        "fetch_size": 30,
    },
    {
        "key": "webdev",
        "config": "webdev",
        "label": "代码开发",
        "metric": "Elo",
        "metric_type": "elo",
        "limit": 15,
        "fetch_size": 25,
    },
    {
        "key": "agent",
        "config": "agent",
        "label": "Agent 任务",
        "metric": "成功率",
        "metric_type": "percent",
        "limit": 15,
        "fetch_size": 25,
    },
    {
        "key": "vision",
        "config": "vision",
        "label": "视觉多模态",
        "metric": "Elo",
        "metric_type": "elo",
        "limit": 15,
        "fetch_size": 25,
    },
    {
        "key": "text_to_image",
        "config": "text_to_image",
        "label": "文生图",
        "metric": "Elo",
        "metric_type": "elo",
        "limit": 15,
        "fetch_size": 25,
    },
]

ORG_DISPLAY = {
    "openai": "OpenAI",
    "anthropic": "Anthropic",
    "google": "Google",
    "meta": "Meta",
    "xai": "xAI",
    "deepseek": "DeepSeek",
    "alibaba": "Alibaba",
    "qwen": "Alibaba",
    "zhipu": "Zhipu",
    "moonshot": "Moonshot",
    "xiaomi": "Xiaomi",
    "baidu": "Baidu",
    "bytedance": "ByteDance",
    "tencent": "Tencent",
    "mistral": "Mistral",
    "amazon": "Amazon",
    "minimax": "MiniMax",
    "stepfun": "StepFun",
    "01-ai": "01.AI",
    "cohere": "Cohere",
    "nvidia": "NVIDIA",
    "black-forest-labs": "Black Forest Labs",
    "ideogram": "Ideogram",
    "recraft": "Recraft",
    "midjourney": "Midjourney",
}


def format_org(org_raw):
    if not org_raw:
        return "Unknown"
    key = str(org_raw).strip().lower()
    if key in ORG_DISPLAY:
        return ORG_DISPLAY[key]
    return str(org_raw).strip().title()


def is_open_license(lic):
    if not lic:
        return False
    low = str(lic).lower()
    return "proprietary" not in low and "unknown" not in low


def fetch_config(cfg):
    params = urllib.parse.urlencode(
        {
            "dataset": DATASET,
            "config": cfg["config"],
            "split": "latest",
            "offset": 0,
            "length": cfg["fetch_size"],
        }
    )
    url = f"{API_URL}?{params}"
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "chengjing-startpage-sync/1.0 (+https://github.com/QwQzy/chengjing)"
        },
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        payload = json.loads(resp.read().decode("utf-8"))

    raw_rows = payload.get("rows", [])
    models = []
    publish_date = None

    for item in raw_rows:
        row = item.get("row", {})
        if row.get("category") not in (None, "overall"):
            continue
        if not publish_date and row.get("leaderboard_publish_date"):
            publish_date = str(row["leaderboard_publish_date"])

        rank = row.get("rank")
        if rank is None:
            rank = len(models) + 1
        else:
            rank = int(round(float(rank)))

        entry = {
            "rank": rank,
            "name": str(row.get("model_name", "")).strip(),
            "org": format_org(row.get("organization")),
            "license": str(row.get("license") or "Proprietary"),
            "open": is_open_license(row.get("license")),
        }

        if cfg["metric_type"] == "percent":
            score = float(row.get("score") or 0) * 100.0
            ci_low = row.get("score_ci_lower")
            ci_high = row.get("score_ci_upper")
            ci = None
            if ci_low is not None and ci_high is not None:
                ci = round(((float(ci_high) - float(ci_low)) / 2.0) * 100.0, 1)
            entry["score"] = round(score, 1)
            entry["ci"] = ci
            entry["votes"] = int(round(float(row.get("session_count") or 0)))
        else:
            rating = float(row.get("rating") or 0)
            low = row.get("rating_lower")
            high = row.get("rating_upper")
            ci = None
            if low is not None and high is not None:
                ci = int(round((float(high) - float(low)) / 2.0))
            entry["score"] = int(round(rating))
            entry["ci"] = ci
            entry["votes"] = int(round(float(row.get("vote_count") or 0)))

        models.append(entry)
        if len(models) >= cfg["limit"]:
            break

    return {
        "key": cfg["key"],
        "label": cfg["label"],
        "metric": cfg["metric"],
        "metric_type": cfg["metric_type"],
        "publish_date": publish_date or "",
        "models": models,
    }


def main():
    os.makedirs(os.path.dirname(JSON_OUT), exist_ok=True)
    os.makedirs(os.path.dirname(JS_OUT), exist_ok=True)

    categories_out = {}
    publish_dates = []

    for cfg in CATEGORIES:
        print(f"Fetching {cfg['config']} ...", flush=True)
        cat_data = fetch_config(cfg)
        categories_out[cfg["key"]] = cat_data
        if cat_data["publish_date"]:
            publish_dates.append(cat_data["publish_date"])
        print(
            f"  -> {len(cat_data['models'])} models (publish_date={cat_data['publish_date']})",
            flush=True,
        )

    latest_publish = max(publish_dates) if publish_dates else ""
    result = {
        "source": "UC Berkeley · LMArena (Chatbot Arena)",
        "source_url": "https://lmarena.ai/leaderboard",
        "dataset": f"https://huggingface.co/datasets/{DATASET}",
        "publish_date": latest_publish,
        "synced_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "categories": categories_out,
    }

    json_text = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    with open(JSON_OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(json_text)

    js_text = (
        "/* 由 scripts/sync_leaderboard.py 自动生成，请勿手动编辑 */\n"
        f"window.__LMARENA_SNAPSHOT__ = {json_text.strip()};\n"
    )
    with open(JS_OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(js_text)

    print(f"Done! Wrote {JSON_OUT} and {JS_OUT} (publish_date={latest_publish})")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Sync failed: {exc}", file=sys.stderr)
        sys.exit(1)
