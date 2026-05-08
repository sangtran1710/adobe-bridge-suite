# Motion QA Checklist

Use this as distilled reusable knowledge, not as a project-specific art direction file.

## Layout

- One frame should have one clear focal point.
- Motion must guide the eye on a natural path instead of forcing visual jumps.
- Check optical centering, not only mathematical centering.
- Keep positions on whole pixels where possible to avoid soft renders.
- Verify padding, safe zones, and inter-element spacing before judging style.

## Typography

- Preserve hierarchy between headline, support text, labels, and footnotes.
- Avoid ugly line breaks, widows, and orphan words.
- Check that text remains readable at small playback sizes.
- Make sure stroke, box, and text weights feel balanced.
- Confirm text stays inside approved zones during the whole motion, not only at hold frames.

## Motion

- Avoid dead linear motion unless the style specifically calls for it.
- Similar elements should share similar easing logic.
- Check intermediate frames for jitter, accidental overlaps, and sub-frame collisions.
- Fast motion should feel intentional; slow motion should still carry energy.
- Hold frames should not feel broken or frozen by accident.

## Review discipline

- Always compare against a fresh export.
- Review start frame, key transition, hold frame, and exit frame.
- If a shot changed direction, update the ref-pack before further edits.
- Distill reusable rules back into `knowledge/`, never dump raw project notes there.
