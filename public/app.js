const transcriptInput = document.getElementById('transcriptInput');
const runBtn = document.getElementById('runBtn');
const resultsSection = document.getElementById('resultsSection');
const spinner = runBtn.querySelector('.spinner');
const btnText = runBtn.querySelector('.btn-text');

let sampleData = [];

// Fetch samples on load
async function fetchSamples() {
    try {
        const response = await fetch('sample-transcripts.json');
        const data = await response.json();
        sampleData = data.transcripts;
    } catch (err) {
        console.error('Failed to load samples:', err);
    }
}

fetchSamples();

function loadSample(index) {
    if (sampleData[index]) {
        transcriptInput.value = sampleData[index].transcript;
    }
}

runBtn.addEventListener('click', async () => {
    const transcript = transcriptInput.value.trim();
    if (!transcript) {
        alert('Please enter a transcript first.');
        return;
    }

    // UI Loading State
    runBtn.disabled = true;
    spinner.classList.remove('hidden');
    btnText.textContent = 'Analyzing...';
    resultsSection.classList.add('hidden');

    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transcript })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Server error');
        }

        const analysis = await response.json();
        renderResults(analysis);
        resultsSection.classList.remove('hidden');
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error(error);
        alert('Analysis failed: ' + error.message);
    } finally {
        runBtn.disabled = false;
        spinner.classList.add('hidden');
        btnText.textContent = 'Run Analysis';
    }
});

function renderResults(data) {
    // Score
    document.getElementById('scoreValue').textContent = data.score.value;
    document.getElementById('scoreLabel').textContent = data.score.label;
    document.getElementById('scoreBand').textContent = data.score.band;
    document.getElementById('scoreJustification').textContent = data.score.justification;
    document.getElementById('confidenceValue').textContent = data.score.confidence;

    // KPIs
    const kpiList = document.getElementById('kpiList');
    kpiList.innerHTML = '';
    (data.kpiMapping || []).forEach(kpi => {
        const div = document.createElement('div');
        div.className = 'kpi-item';
        div.innerHTML = `
            <div class="kpi-header">
                <span class="kpi-name">${kpi.kpi}</span>
                <span class="kpi-tag tag-${kpi.systemOrPersonal}">${kpi.systemOrPersonal}</span>
            </div>
            <p class="kpi-evidence">${kpi.evidence}</p>
        `;
        kpiList.appendChild(div);
    });

    // Evidence
    const evidenceList = document.getElementById('evidenceList');
    evidenceList.innerHTML = '';
    (data.evidence || []).forEach(item => {
        const div = document.createElement('div');
        div.className = `evidence-item ${item.signal}`;
        div.innerHTML = `
            <span class="quote">"${item.quote}"</span>
            <p class="interpretation"><strong>${item.dimension.toUpperCase()}:</strong> ${item.interpretation}</p>
        `;
        evidenceList.appendChild(div);
    });

    // Gaps
    const gapList = document.getElementById('gapList');
    gapList.innerHTML = '';
    (data.gaps || []).forEach(gap => {
        const div = document.createElement('div');
        div.className = 'gap-item';
        div.innerHTML = `<span class="gap-dimension">${gap.dimension}:</span> ${gap.detail}`;
        gapList.appendChild(div);
    });

    // Follow-ups
    const followUpList = document.getElementById('followUpList');
    followUpList.innerHTML = '';
    (data.followUpQuestions || []).forEach(fq => {
        const div = document.createElement('div');
        div.className = 'follow-up-item';
        div.innerHTML = `
            <span class="follow-up-question">${fq.question}</span>
            <p class="follow-up-meta">Targets: ${fq.targetGap} | Looking for: ${fq.lookingFor}</p>
        `;
        followUpList.appendChild(div);
    });
}
