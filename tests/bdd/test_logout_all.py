"""驗收：登出所有裝置（spec/features/登出所有裝置.feature）。"""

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
    "後置：其他使用者的登入憑證不受影響 — 公關登出所有裝置後，新進幹部仍可使用": "M3",
}

scenarios(feature("登出所有裝置"))


@when(step('"X" 以登入憑證 "X" 登出所有裝置'))
def when_logout_all(world, a, b):
    token = world.extra["tokens"][b]
    world.request(None, "POST", "/auth/logout-all", headers={"Authorization": f"Bearer {token}"})
