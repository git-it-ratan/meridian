gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);

// Empty on localhost and on a host that runs server.js. Set in config.js
// when the HTML is on GitHub Pages and the API is on another public URL.
const API_BASE = (window.MERIDIAN_API || "").replace(/\/$/, "");

function apiUrl(path) {
    return `${API_BASE}${path}`;
}

function connectionErrorMessage() {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
        return "There was an error connecting to the AI. Make sure your local server is running!";
    }
    if (!API_BASE) {
        return "This page is on GitHub Pages, which cannot run the AI server. Deploy server.js and set MERIDIAN_API in config.js to that public URL.";
    }
    return "There was an error connecting to the AI server. If it was asleep, wait a minute and try again.";
}

const features = document.querySelectorAll('.feature');
const stands = document.querySelectorAll('.stand');

const nextBtns = document.querySelectorAll('.next-button');
const prevBtns = document.querySelectorAll('.prev-button');
const submitBtn = document.querySelector('.submit-button');

const skillsForms = document.querySelectorAll('.skills-form');
const ssNextButton = document.getElementById('ss-next-button');
const hsNextButton = document.getElementById('hs-next-button');
const hsPrevButton = document.getElementById('hs-prev-button');
const ptPrevButton = document.getElementById('pt-prev-button');
const ssForm = document.getElementById('ss-form');
const hsForm = document.getElementById('hs-form');
const ptForm = document.getElementById('pt-form');

features.forEach(feature => {
    gsap.from(feature, {
        scrollTrigger: {
            trigger: feature,
            scroller: "body",
            scrub: 2,
            start: "top 80%",
            end: "top 60%",
            scrub: true,
            // markers: true,
        },
        y: 50,
        opacity: 0
    })
});

stands.forEach(stand => {
    gsap.from(stand, {
        scrollTrigger: {
            trigger: stand,
            scroller: "body",
            scrub: 2,
            start: "top 80%",
            end: "top 60%",
            scrub: true,
        },
        y: 50,
        opacity: 0
    })
});

nextBtns.forEach(nextBtn => {
    nextBtn.addEventListener('mouseover', () => {
        nextBtn.innerHTML = 'Next &rarr;';
        nextBtn.style.background = 'url(./bg2.jpg)';
        nextBtn.style.backgroundSize = 'cover';
        nextBtn.style.backgroundPosition = 'bottom';
        nextBtn.style.backgroundRepeat = 'no-repeat';
    });

    nextBtn.addEventListener('mouseout', () => {
        nextBtn.innerHTML = 'Next';
        nextBtn.style.background = 'transparent';
    });
})

prevBtns.forEach(prevBtn => {
    prevBtn.addEventListener('mouseover', () => {
        prevBtn.innerHTML = 'Previous &larr;';
        prevBtn.style.background = 'url(./bg2.jpg)';
        prevBtn.style.backgroundSize = 'cover';
        prevBtn.style.backgroundPosition = 'bottom';
        prevBtn.style.backgroundRepeat = 'no-repeat';
    });

    prevBtn.addEventListener('mouseout', () => {
        prevBtn.innerHTML = 'Previous';
        prevBtn.style.background = 'transparent';
    });
});

submitBtn.addEventListener('mouseover', () => {
    submitBtn.innerHTML = 'Submit &uarr;';
    // submitBtn.style.transform = 'scaleX(1.05)';
    submitBtn.style.background = 'url(./bg2.jpg)';
    submitBtn.style.backgroundSize = 'cover';
    submitBtn.style.backgroundPosition = 'bottom';
    submitBtn.style.backgroundRepeat = 'no-repeat';
});

submitBtn.addEventListener('mouseout', () => {
    submitBtn.innerHTML = 'Submit';
    // submitBtn.style.transform = 'scale(1)';
    submitBtn.style.background = 'transparent';
});

ssNextButton.addEventListener('click', (e) => {
    e.preventDefault();
    ssForm.classList.remove('active');
    hsForm.classList.add('active');
});

hsNextButton.addEventListener('click', (e) => {
    e.preventDefault();
    hsForm.classList.remove('active');
    ptForm.classList.add('active');
});

hsPrevButton.addEventListener('click', (e) => {
    e.preventDefault();
    hsForm.classList.remove('active');
    ssForm.classList.add('active');
});

ptPrevButton.addEventListener('click', (e) => {
    e.preventDefault();
    ptForm.classList.remove('active');
    hsForm.classList.add('active');
});

function getScore(value) {
    switch (value.toLowerCase()) {
        case "excellent":
        case "very well":
        case "highly detail-oriented":
        case "very open":
        case "extremely important":
            return 3;
        case "good":
        case "well":
        case "somewhat detail-oriented":
        case "open":
        case "important":
            return 2;
        case "average":
        case "balanced":
        case "somewhat important":
            return 1;
        default:
            return 0;
    }
}

submitBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    const formData = new FormData(document.querySelector("form"));
    let scores = { soft: 0, hard: 0, traits: 0 };

    formData.forEach((value, key) => {
        let score = getScore(value);
        if (key.startsWith("ss")) scores.soft += score;
        if (key.startsWith("hs")) scores.hard += score;
        if (key.startsWith("pt")) scores.traits += score;
    });

    // Show loading state
    submitBtn.innerHTML = 'Analyzing...';
    submitBtn.disabled = true;

    const hobbies = document.getElementById("hobbies-input").value;

    try {
        const response = await fetch(apiUrl('/api/generate-role'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                softSkills: scores.soft,
                hardSkills: scores.hard,
                personalityTraits: scores.traits,
                hobbies: hobbies
            }),
        });

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();

        document.getElementById("roleTitle").innerHTML = `Best match: <span>${data.role}</span>`;
        document.getElementById("roleDescription").innerHTML = data.description;
        document.getElementById("results").style.display = "block";

        document.getElementById("roadmapBtn").onclick = async function () {
            const btn = document.getElementById("roadmapBtn");
            btn.innerHTML = 'Generating Roadmap...';
            btn.disabled = true;

            try {
                const roadmapRes = await fetch(apiUrl('/api/generate-roadmap'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ role: data.role })
                });

                if (!roadmapRes.ok) throw new Error('Failed to fetch roadmap');

                const steps = await roadmapRes.json();

                const stepsHtml = steps.map(step => `
                    <div class="roadmap-step">
                        <div class="step-number">${step.step}</div>
                        <div class="step-content">
                            <h4>${step.title}</h4>
                            <p>${step.description}</p>
                        </div>
                    </div>
                `).join('');

                document.getElementById('roadmapSteps').innerHTML = stepsHtml;
                document.getElementById('roadmapContainer').style.display = 'block';

                // gsap.from(".roadmap-step", { 
                //     opacity: 0, 
                //     x: -20, 
                //     duration: 0.5, 
                //     stagger: 0.2 
                // });

                btn.style.display = 'none'; // Hide button after generating
            } catch (err) {
                console.error(err);
                alert("Failed to generate roadmap. Try again later.");
                btn.innerHTML = 'View Roadmap';
                btn.disabled = false;
            }
        };

        gsap.from("#results", { opacity: 0, y: -20, duration: 1 });
    } catch (error) {
        console.error('Error fetching role:', error);
        alert(connectionErrorMessage());
    } finally {
        submitBtn.innerHTML = 'Submit';
        submitBtn.disabled = false;
    }
});

const menuIcon = document.getElementById('menu-icon');
const navList = document.getElementById('nav-list');

if (menuIcon && navList) {
    menuIcon.addEventListener('click', () => {
        navList.classList.toggle('active');
    });
}

// Fast Track Logic
const fastTrackBtn = document.getElementById("fastTrackBtn");
if (fastTrackBtn) {
    fastTrackBtn.addEventListener("click", async () => {
        const role = document.getElementById("fastTrackRole").value.trim();
        if (!role) {
            alert("Please enter a role first!");
            return;
        }

        fastTrackBtn.innerHTML = "Generating...";
        fastTrackBtn.disabled = true;

        try {
            const roadmapRes = await fetch(apiUrl('/api/generate-roadmap'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: role })
            });

            if (!roadmapRes.ok) {
                const errData = await roadmapRes.json().catch(() => ({}));
                throw new Error(errData.error || 'Failed to fetch roadmap');
            }

            const steps = await roadmapRes.json();

            const stepsHtml = steps.map(step => `
                <div class="roadmap-step">
                    <div class="step-number">${step.step}</div>
                    <div class="step-content">
                        <h4>${step.title}</h4>
                        <p>${step.description}</p>
                    </div>
                </div>
            `).join('');

            document.getElementById('fastTrackRoadmapSteps').innerHTML = stepsHtml;
            document.getElementById('fastTrackRoadmapContainer').style.display = 'block';

        } catch (err) {
            console.error(err);
            alert(err.message === "Failed to fetch" ? connectionErrorMessage() : "Error: " + err.message);
        } finally {
            fastTrackBtn.innerHTML = "Get Roadmap";
            fastTrackBtn.disabled = false;
        }
    });
}
