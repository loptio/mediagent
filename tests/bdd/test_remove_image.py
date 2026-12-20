"""驗收：移除圖片（spec/features/移除圖片.feature）。"""

from datetime import timedelta  # noqa: F401

from pytest_bdd import given, scenarios, then, when  # noqa: F401
from sqlalchemy import select  # noqa: F401

from app.core import clock, models  # noqa: F401
from tests.bdd import labels as L  # noqa: F401
from tests.bdd.conftest import feature
from tests.bdd.labels import code, tw_time  # noqa: F401
from tests.bdd.steps.common import Result, iso, rows, step  # noqa: F401

# 尚未實作的功能：{"Rule 或 Rule — Example": "原因"}
PENDING: dict[str, str] = {}

# 用到其他模組的例子：{"Rule 或 Rule — Example": "模組代號"}；模組合併前略過，合併後自動執行
REQUIRES: dict[str, str] = {
    "前置：貼文的目標平台帳號含 Instagram 時，不能移除圖片 — 草稿取消選擇 Instagram 後，可以移除圖片": "M4",
}

scenarios(feature("移除圖片"))
