"""測試依賴的模組：各模組在獨立的分支開發、依序合併。

測試若用到還沒合併的模組，以 @pytest.mark.requires("M4") 宣告（驗收例子在測試檔的 REQUIRES 宣告），
模組合併前自動略過，合併後自動執行，不需要回頭修改測試。
"""

import importlib.util

import pytest

MODULES = {
    "M1": "app.m1_accounts",
    "M2": "app.m2_platforms",
    "M3": "app.m3_posts",
    # app.m4_scheduling 的 lifecycle 屬於共用核心，以 router 判斷 M4 是否已合併
    "M4": "app.m4_scheduling.router",
    "M5": "app.m5_publishing",
    "F": "app.f_audit",
}


def missing_modules(codes) -> list[str]:
    """回傳還沒合併進來的模組代號。"""
    unknown = [code for code in codes if code not in MODULES]
    if unknown:
        raise pytest.UsageError(f"未知的模組代號：{unknown}（可用：{sorted(MODULES)}）")
    return [code for code in codes if importlib.util.find_spec(MODULES[code]) is None]
