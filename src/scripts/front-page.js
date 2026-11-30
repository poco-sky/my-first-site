let disconnect;
function mount() {
    const page = document.querySelector(".press");
    if (!page || page.dataset.mounted) return;
    disconnect?.();
    page.dataset.mounted = "true";
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const now = new Date();

    const journalDate = page.querySelector("[data-journal-date]");

    if (journalDate) {
        const formatter = new Intl.DateTimeFormat("en-US", {
            timeZone: "Asia/Tokyo",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            weekday: "short",
        });

        const parts = Object.fromEntries(
            formatter.formatToParts(now).map(({ type, value }) => [type, value])
        );

        const date = `${parts.year}-${parts.month}-${parts.day}`;
        journalDate.dateTime = date;
        journalDate.textContent = `${date} ${parts.weekday}.`;
    }
    const yearMonth = new Intl.DateTimeFormat("en", {
        year: "numeric", month: "2-digit", timeZone: "Asia/Tokyo",
    }).formatToParts(now);
    const part = name => yearMonth.find(value => value.type === name).value;
    const prefix = part("year") + "-" + part("month");
    page.querySelector("[data-month]").textContent = now.toLocaleDateString("en-US", {
        month: "long", year: "numeric", timeZone: "Asia/Tokyo",
    }).toUpperCase();
    const dates = JSON.parse(page.dataset.dates);
    const counters = [...page.querySelectorAll("[data-count]")].map(el => ({
        el, total: dates[el.dataset.count].filter(date => date.startsWith(prefix)).length,
    }));
    for (const { el } of counters) {
        el.textContent = "+?";
    }
    let countFrame;
    const visibleRatio = 0.75;
    const delayMs = 300;
    const msPerCount = 85;

    const observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < visibleRatio) return;
        observer.disconnect();

        const start = performance.now() + delayMs;

        const totalCounts = counters.reduce((sum, row) => sum + row.total, 0);

        function animate(time) {
            const elapsed = Math.max(0, time - start);
            const completedCounts = reduce.matches
                ? totalCounts
                : Math.min(totalCounts, Math.floor(elapsed / msPerCount));

            // 増えた分を上の行から順番に割り当てる
            let remaining = completedCounts;

            for (const { el, total } of counters) {
                const value = Math.min(remaining, total);

                if (value > 0) {
                    el.textContent = "+ " + value;
                } else if (total === 0 && remaining === 0 && time >= start) {
                    el.textContent = "+ 0";
                } else {
                    el.textContent = "+？";
                }

                remaining -= total;
            }

            if (time < start || completedCounts < totalCounts) {
                countFrame = requestAnimationFrame(animate);
            }
        }

        countFrame = requestAnimationFrame(animate);
    }, {
        threshold: visibleRatio,
    });

    observer.observe(page.querySelector(".press-ledger dl"));
    const facts = JSON.parse(page.dataset.facts);
    let previous;
    try { previous = sessionStorage.getItem("sora-home-fact"); } catch { }
    const choices = facts.filter(fact => fact !== previous);
    const fact = choices[Math.floor(Math.random() * choices.length)] ?? facts[0];
    page.querySelector("[data-fact]").textContent = fact;
    try { sessionStorage.setItem("sora-home-fact", fact); } catch { }

    const recordWindow = page.querySelector(".press-window");

    recordWindow?.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") {
            recordWindow.setAttribute("data-pointer-inside", "");
        }
    }, options);

    recordWindow?.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse") {
            recordWindow.removeAttribute("data-pointer-inside");
        }
    }, options);

    const swipeArea = page.querySelector(".press-window");
    const belt = swipeArea?.querySelector(".press-belt");

    if (swipeArea && belt) {
        const mobile = window.matchMedia("(max-width: 700px)");
        let gesture = null;
        let suppressClick = false;

        swipeArea.addEventListener("pointerdown", (event) => {
            suppressClick = false;

            if (!mobile.matches || event.pointerType !== "touch" || !event.isPrimary) {
                return;
            }

            const drift = belt.getAnimations().find(
                animation => animation.animationName === "press-drift"
            );

            if (!drift) return;

            gesture = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                drift,
                dragging: false,
            };
        }, options);

        swipeArea.addEventListener("pointermove", (event) => {
            if (!gesture || event.pointerId !== gesture.id) return;

            const dx = event.clientX - gesture.x;
            const dy = event.clientY - gesture.y;

            if (!gesture.dragging) {
                // 指の小さな揺れはタップとして扱う
                if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;

                // 縦に動かしたときは通常のページスクロール
                if (Math.abs(dy) >= Math.abs(dx)) {
                    gesture = null;
                    return;
                }

                // 同じ曲の並びが2組あるので、列の半分が1周の距離
                gesture.distance = belt.getBoundingClientRect().width / 2;
                gesture.duration = Number(gesture.drift.effect.getTiming().duration);
                if (!gesture.distance || !gesture.duration) return;

                gesture.startTime = Number(gesture.drift.currentTime);
                gesture.dragging = true;
                suppressClick = true;
                swipeArea.setAttribute("data-swiping", "");
                swipeArea.setPointerCapture(event.pointerId);
            }

            // 長くスワイプするほど、ジャケットの移動倍率を上げる（最大4倍）
            const swipeMultiplier = Math.min(4, 1 + Math.abs(dx) / 100);
            const swipeDistance = dx * swipeMultiplier;
            const time = gesture.startTime + (swipeDistance / gesture.distance) * gesture.duration;
            // 左右どちらへ1周分を超えて動かしても、継ぎ目なくつなぐ
            gesture.drift.currentTime =
                ((time % gesture.duration) + gesture.duration) % gesture.duration;
        }, options);

        const finishSwipe = (event) => {
            if (!gesture || event.pointerId !== gesture.id) return;

            gesture = null;
            swipeArea.removeAttribute("data-swiping");
        };

        swipeArea.addEventListener("pointerup", finishSwipe, options);
        swipeArea.addEventListener("pointercancel", finishSwipe, options);
        swipeArea.addEventListener("lostpointercapture", finishSwipe, options);

        // 横スワイプを終えた指で、意図せず曲が再生されるのを防ぐ
        swipeArea.addEventListener("click", (event) => {
            if (!suppressClick || event.detail === 0) return;

            suppressClick = false;
            event.preventDefault();
            event.stopPropagation();
        }, { ...options, capture: true });
    }

    const audio = document.querySelector("#site-audio");
    function syncRecords() {
        for (const button of page.querySelectorAll("[data-audio]")) {
            const trackUrl = new URL(button.dataset.audio, location.href).href;
            const isCurrent = Boolean(
                audio && audio.src === trackUrl && !audio.ended
            );
            const playing = isCurrent && !audio.paused;

            button.toggleAttribute("data-current", isCurrent);
            button.setAttribute("aria-pressed", String(Boolean(playing)));
            button.setAttribute("aria-label", button.textContent.trim() + (playing ? "を一時停止" : "を再生"));
        }
    }
    for (const event of ["play", "pause", "ended", "emptied", "error"]) audio?.addEventListener(event, syncRecords, options);
    syncRecords();
    function progress() {
        const distance = document.documentElement.scrollHeight - innerHeight;
        page.style.setProperty("--read", distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0);
    }
    window.addEventListener("scroll", progress, { ...options, passive: true });
    window.addEventListener("resize", progress, options);
    progress();
    disconnect = () => { delete page.dataset.mounted; controller.abort(); observer.disconnect(); cancelAnimationFrame(countFrame); };
}
document.addEventListener("astro:page-load", mount);
document.addEventListener("astro:before-swap", () => disconnect?.());
if (document.readyState !== "loading") mount();
