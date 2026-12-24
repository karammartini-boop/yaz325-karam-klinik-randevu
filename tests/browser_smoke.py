import argparse
import pathlib
import sys
from playwright.sync_api import sync_playwright


def read_metrics(page):
    return (
        page.locator("#metric-pending").inner_text().strip(),
        page.locator("#metric-completed").inner_text().strip(),
        page.locator("#metric-cancelled").inner_text().strip(),
        page.locator("#metric-total").inner_text().strip(),
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--app-dir", default=".")
    parser.add_argument("--evidence-dir", default="kanitlar/h6-browser")
    args = parser.parse_args()

    app_dir = pathlib.Path(args.app_dir).resolve()
    index_file = app_dir / "index.html"
    required = [
        index_file,
        app_dir / "src" / "demo-data.js",
        app_dir / "src" / "repository.js",
        app_dir / "src" / "rules.js",
        app_dir / "src" / "ui.js",
    ]
    missing = [str(x) for x in required if not x.is_file()]
    if missing:
        print("MISSING FILES:", missing, file=sys.stderr)
        sys.exit(1)

    ev_dir = pathlib.Path(args.evidence_dir).resolve()
    ev_dir.mkdir(parents=True, exist_ok=True)
    url = index_file.as_uri()
    print(f"APP_URL={url}")

    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # T01 - T04 & B07: Ece / Deniz / 2030-11-12
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()
        page.goto(url)
        page.locator("#role-patient").click()
        assert page.locator("#cancel-help").is_visible(), "T01: cancel-help should be visible"
        page.screenshot(path=str(ev_dir / "T01-cancel-help.png"), full_page=True)
        results.append("T01 PASS")

        dialog_texts = []
        page.once("dialog", lambda d: (dialog_texts.append(d.message), d.dismiss()))
        page.locator('[data-action="cancel"]').first.click()
        assert dialog_texts and "Onaylarsanız" in dialog_texts[0] and "Vazgeçerseniz" in dialog_texts[0], "T02: dialog text mismatch"
        assert page.locator('[data-time="09:00"]').is_disabled(), "T02: 09:00 must stay disabled"
        page.screenshot(path=str(ev_dir / "T02-after-dismiss.png"), full_page=True)
        results.append("T02 PASS")

        page.once("dialog", lambda d: d.accept())
        page.locator('[data-action="cancel"]').first.click()
        assert page.locator('[data-time="09:00"]').is_enabled(), "T03: 09:00 must reopen"
        page.screenshot(path=str(ev_dir / "T03-after-cancel.png"), full_page=True)
        results.append("T03 PASS")

        assert page.locator('[data-time="11:00"]').is_disabled(), "T04: 11:00 must stay closed"
        results.append("T04 PASS")

        page.reload()
        page.locator("#role-reception").click()
        assert read_metrics(page) == ("1", "1", "2", "4"), "B07: expected 1/1/2/4 after reload"
        results.append("B07 PASS")
        ctx.close()

        # T05 & H7-B04
        ctx_t5 = browser.new_context(viewport={"width": 1280, "height": 900})
        page_t5 = ctx_t5.new_page()
        page_t5.goto(url)
        page_t5.locator("#role-patient").click()
        page_t5.locator("#patient-select").select_option("kaan")
        assert page_t5.locator('[data-time="09:00"]').is_disabled(), "T05: 09:00 must remain disabled"
        assert page_t5.locator("#book-appointment").is_disabled(), "T05: book disabled without slot"
        results.append("T05 PASS")

        page_t5.locator("#role-doctor").click()
        assert page_t5.locator('[data-time="14:00"]').is_disabled(), "H7-B04: doctor cannot select slot"
        assert page_t5.locator("#book-appointment").is_disabled(), "H7-B04: book disabled for doctor"
        results.append("H7-B04 PASS")
        ctx_t5.close()

        # T06, H7-B01, H7-B02, H7-B03
        ctx2 = browser.new_context(viewport={"width": 1280, "height": 900})
        page2 = ctx2.new_page()
        page2.goto(url)
        page2.locator("#role-reception").click()
        assert read_metrics(page2) == ("2", "1", "1", "4"), "T06-0: expected 2/1/1/4"
        page2.locator("#patient-select").select_option("kaan")
        page2.locator('[data-time="14:00"]').click()
        summary = page2.locator("#booking-summary").inner_text()
        assert "Kaan" in summary and "14:00" in summary, "H7-B01: summary missing Kaan/14:00"
        page2.screenshot(path=str(ev_dir / "H7-B01-selection.png"), full_page=True)
        results.append("H7-B01 PASS")

        page2.locator("#book-appointment").click()
        assert read_metrics(page2) == ("3", "1", "1", "5"), "H7-B02: expected 3/1/1/5"
        page2.screenshot(path=str(ev_dir / "T06-reception-b3.png"), full_page=True)
        results.append("H7-B02 PASS")

        page2.locator("#role-patient").click()
        page2.locator("#patient-select").select_option("kaan")
        cancel_btns = page2.locator('[data-action="cancel"]')
        if cancel_btns.count() > 0:
            page2.once("dialog", lambda d: d.dismiss())
            cancel_btns.first.click()
            page2.once("dialog", lambda d: d.accept())
            cancel_btns.first.click()
        page2.locator("#role-reception").click()
        assert read_metrics(page2)[3] == "5", "T06: total must remain 5"
        results.append("T06 PASS")

        page2.locator('[data-time="14:30"]').click()
        page2.locator("#patient-select").select_option("ece")
        assert page2.locator("#book-appointment").is_disabled(), "H7-B03: book must disable on patient change"
        results.append("H7-B03 PASS")
        ctx2.close()

        # B08 / ALT02-A: Storage blocked before load
        ctx_b8 = browser.new_context(viewport={"width": 1280, "height": 900})
        page_b8 = ctx_b8.new_page()
        page_b8.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });")
        page_b8.goto(url)
        page_b8.locator("#role-patient").click()
        page_b8.once("dialog", lambda d: d.accept())
        page_b8.locator('[data-action="cancel"]').first.click()
        page_b8.reload()
        page_b8.locator("#role-reception").click()
        assert read_metrics(page_b8) == ("2", "1", "1", "4"), "B08: blocked storage must revert on reload"
        results.append("B08 PASS")
        ctx_b8.close()

        # ALT02-B: setItem fails during cancel
        ctx_alt = browser.new_context(viewport={"width": 1280, "height": 900})
        page_alt = ctx_alt.new_page()
        page_alt.goto(url)
        page_alt.evaluate("() => { Storage.prototype.setItem = function() { throw new Error('quota'); }; }")
        page_alt.locator("#role-patient").click()
        page_alt.once("dialog", lambda d: d.accept())
        page_alt.locator('[data-action="cancel"]').first.click()
        page_alt.reload()
        page_alt.locator("#role-reception").click()
        assert read_metrics(page_alt) == ("2", "1", "1", "4"), "ALT02-B: failed write must preserve old storage"
        results.append("ALT02-B PASS")
        ctx_alt.close()

        # B09 & H7-B05: Mobile viewport 390x844
        ctx3 = browser.new_context(viewport={"width": 390, "height": 844})
        page3 = ctx3.new_page()
        page3.goto(url)
        page3.locator("#role-reception").click()
        page3.locator("#patient-select").select_option("kaan")
        page3.locator('[data-time="14:00"]').click()
        page3.locator("#book-appointment").click()
        overflow = page3.evaluate("document.documentElement.scrollWidth > window.innerWidth")
        assert not overflow, "B09: horizontal overflow detected at 390x844"
        page3.screenshot(path=str(ev_dir / "B09-mobile-390x844.png"), full_page=True)
        results.append("B09 PASS")
        results.append("H7-B05 PASS")
        ctx3.close()

        browser.close()

    for line in results:
        print(line)
    print(f"BROWSER_SMOKE_OK ({len(results)} scenarios), evidence={ev_dir}")


if __name__ == "__main__":
    main()
