import assert from "node:assert/strict";
import { test } from "node:test";

import { recordingPart } from "../../lib/voice-options";

test("identifies the recorded part independently of the ensemble", () => {
  assert.equal(recordingPart("ALTO", "ELIKUREN"), "ALTO");
  assert.equal(recordingPart("SOPRANO", "MUSICAL_TEAM"), "SOPRANO");
  assert.equal(recordingPart("FULL_RECORDING", "ELIKUREN"), null);
});

test("supports recordings with only a legacy voice group", () => {
  assert.equal(recordingPart("OTHER", "TENOR"), "TENOR");
  assert.equal(recordingPart("OTHER", null), null);
});
