"""The demo harness must stay coupled to the real retry wording.

demo/banishment.py decides whether to fabricate or ground by matching the prompt against
RETRY_MARKERS, which duplicates skeleton.personas.generator.render_feedback. If that
wording ever changes, the harness silently fabricates on every attempt: the turn declines
instead of recovering, no exception is raised, and the banishment shot in the video breaks
with no warning. These tests fail loudly instead.
"""

import asyncio
import importlib
import json
import socket

import pytest

from skeleton.personas.generator import render_feedback
from skeleton.personas.llm import LLMRequest, Message
from skeleton.verify.codes import ReasonCode
from skeleton.verify.flow import AttemptFailure
from skeleton.verify.models import Banishment

banishment = importlib.import_module("demo.banishment")

BANISHED = Banishment(
    claim_text="It never existed.",
    reason=ReasonCode.FILE_NOT_FOUND,
    message="File not found: nope.py",
    attempt=1,
    snapshot_id="deadbeef",
)


def _request(*contents: str) -> LLMRequest:
    return LLMRequest(
        system="s", messages=tuple(Message(role="user", content=c) for c in contents)
    )


def _complete(client: object, request: LLMRequest) -> dict:
    response = asyncio.run(client.complete(request))  # type: ignore[attr-defined]
    return json.loads(response.text)["claims"][0]


def test_markers_match_real_banishment_feedback() -> None:
    assert render_feedback([BANISHED]).startswith(banishment.RETRY_MARKERS)


def test_markers_match_real_failure_feedback() -> None:
    failure = AttemptFailure(kind="generator_error", detail="boom")
    assert render_feedback(failure).startswith(banishment.RETRY_MARKERS)


def test_first_attempt_fabricates_an_unresolvable_citation() -> None:
    claim = _complete(banishment.ScriptedGhost(), _request("Why?"))
    assert claim == banishment.FABRICATED


def test_retry_grounds() -> None:
    ghost = banishment.ScriptedGhost()
    _complete(ghost, _request("Why?"))
    claim = _complete(ghost, _request("Why?", render_feedback([BANISHED])))
    assert claim == banishment.GROUNDED
    assert (ghost.fabricated, ghost.grounded) == (1, 1)


def test_every_turn_banishes_then_grounds() -> None:
    """FakeLLMClient replays a fixed list and raises once exhausted, so it dies after one
    turn in a UI session. This client is keyed on the request, so it does not."""
    ghost = banishment.ScriptedGhost()
    for bad, good in banishment.PAIRS:
        assert _complete(ghost, _request("Q")) == bad
        assert _complete(ghost, _request("Q", render_feedback([BANISHED]))) == good
    n = len(banishment.PAIRS)
    assert (ghost.fabricated, ghost.grounded) == (n, n)


def test_consecutive_turns_do_not_repeat_themselves() -> None:
    """One pair meant every turn returned the same sentence word for word, which reads as
    canned on camera and undermines the only thing the demo exists to show."""
    ghost = banishment.ScriptedGhost()
    seen = [_complete(ghost, _request("Q"))["text"] for _ in range(len(banishment.PAIRS))]
    assert len(set(seen)) == len(seen)


def test_the_retry_answers_the_question_the_fabrication_was_about() -> None:
    """The grounded reply must come from the pair the first attempt chose, not the next
    one, or the recovery answers a different question than the one that was banished."""
    ghost = banishment.ScriptedGhost()
    _complete(ghost, _request("Q"))  # turn 1 takes pair 0
    _complete(ghost, _request("Q", render_feedback([BANISHED])))
    assert _complete(ghost, _request("Q")) == banishment.PAIRS[1][0]
    assert (
        _complete(ghost, _request("Q", render_feedback([BANISHED]))) == banishment.PAIRS[1][1]
    )


def test_every_pair_fabricates_a_file_and_grounds_in_a_different_one() -> None:
    for bad, good in banishment.PAIRS:
        bad_file = bad["citations"][0]["file"]  # type: ignore[index]
        good_file = good["citations"][0]["file"]  # type: ignore[index]
        assert bad_file != good_file


def test_claims_carry_no_digits() -> None:
    """A figure must be backed by Finding.metrics or the verifier banishes it as
    unbacked_number, which would bury the reason code the demo exists to show."""
    for claim in (banishment.FABRICATED, banishment.GROUNDED):
        assert not any(ch.isdigit() for ch in str(claim["text"]))


def test_port_precheck_rejects_a_port_being_listened_on() -> None:
    """uvicorn binds last, so without this a stale server costs the full 20s clone and
    then fails -- after the ready banner has printed, making the banner a lie."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as held:
        held.bind(("127.0.0.1", 0))
        held.listen(1)
        port = held.getsockname()[1]
        with pytest.raises(SystemExit) as exc:
            banishment._require_free_port("127.0.0.1", port)
    message = str(exc.value)
    assert str(port) in message
    assert "lsof" in message, "the error must carry the command that fixes it"


def test_port_precheck_allows_a_free_port() -> None:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    banishment._require_free_port("127.0.0.1", port)
