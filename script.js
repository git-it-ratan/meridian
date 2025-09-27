gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);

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

submitBtn.addEventListener("click", (e) => {
    e.preventDefault();

    const formData = new FormData(document.querySelector("form"));
    let scores = { soft: 0, hard: 0, traits: 0 };

    formData.forEach((value, key) => {
        let score = getScore(value);
        if (key.startsWith("ss")) scores.soft += score;
        if (key.startsWith("hs")) scores.hard += score;
        if (key.startsWith("pt")) scores.traits += score;
    });

    let role = "Generalist";
    if (scores.hard >= 10 && scores.soft >= 8) {
        role = "Software Engineer";
    } else if (scores.traits >= 10 && scores.soft >= 8) {
        role = "Team Leader";
    } else if (scores.hard >= 8 && scores.traits >= 8) {
        role = "Data Analyst";
    } else if (scores.soft >= 10 && scores.traits >= 10) {
        role = "UI/UX Designer";
    } else if (scores.traits < 6 && scores.hard >= 10) {
        role = "Independent Researcher";
    }

    document.getElementById("roleTitle").innerHTML = `Best match: <span>${role}</span>`;
    document.getElementById("roleDescription").innerHTML = `Soft Skills: ${scores.soft}, Hard Skills: ${scores.hard}, Personality Traits: ${scores.traits}`;
    document.getElementById("results").style.display = "block";

    document.getElementById("roadmapBtn").onclick = function () {
        alert("Roadmap feature coming soon! Stay tuned.");
    };

    gsap.from("#results", { opacity: 0, y: -20, duration: 1 });
});
