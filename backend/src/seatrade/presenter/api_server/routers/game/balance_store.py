INITIAL_GOLD = 200

# in-memory: user_id (str) → gold (int)
# resets when server restarts; no cross-session persistence needed
_balances: dict[str, int] = {}


def start(user_id: str) -> int:
    _balances[user_id] = INITIAL_GOLD
    return INITIAL_GOLD


def sync(user_id: str, delta: int) -> tuple[int, bool]:
    """Apply delta, return (new_gold, game_over).
    game_over=True when balance would go below 0 — clamp to 0.
    """
    current = _balances.get(user_id, INITIAL_GOLD)
    new_gold = current + delta
    if new_gold < 0:
        _balances[user_id] = 0
        return 0, True
    _balances[user_id] = new_gold
    return new_gold, False


def get(user_id: str) -> int:
    return _balances.get(user_id, INITIAL_GOLD)
