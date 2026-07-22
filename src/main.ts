import './style.css'

type Drug = { id: number; name: string; strength: string; generics: string[]; source: string }
type PrescriptionDrug = Drug & { dosage: string; frequency: string; duration: string; note: string; selectedGeneric: string }

const drugs: Drug[] = [
  { id: 1, name: 'Amoxicillin', strength: '500 mg capsule', generics: ['Amoxicillin'], source: 'National Drug Database' },
  { id: 2, name: 'Azithromycin', strength: '250 mg tablet', generics: ['Azithromycin'], source: 'National Drug Database' },
  { id: 3, name: 'Metformin', strength: '500 mg tablet', generics: ['Metformin Hydrochloride'], source: 'National Drug Database' },
  { id: 4, name: 'Pantoprazole', strength: '40 mg tablet', generics: ['Pantoprazole Sodium', 'Pantoprazole'], source: 'National Drug Database' },
  { id: 5, name: 'Paracetamol', strength: '650 mg tablet', generics: ['Acetaminophen', 'Paracetamol'], source: 'National Drug Database' },
  { id: 6, name: 'Atorvastatin', strength: '10 mg tablet', generics: ['Atorvastatin Calcium'], source: 'National Drug Database' },
]

let step = 1
let query = ''
let items: PrescriptionDrug[] = []
let submitted = false

const app = document.querySelector<HTMLDivElement>('#app')!

const icon = (name: 'plus' | 'search' | 'chevron' | 'trash' | 'check' | 'arrow') => {
  const paths = {
    plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
    chevron: '<path d="m7 10 5 5 5-5"/>', trash: '<path d="M4 7h16M10 11v6m4-6v6M9 7l1-2h4l1 2m-9 0 1 13h10l1-13"/>',
    check: '<path d="m5 12 4 4L19 6"/>', arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>'
  }
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`
}

const geneLogo = `<svg class="gene-logo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#ffffff18" stroke-width="1.5" d="M24 4 39 10v11c0 10-6.2 18.2-15 23C15.2 39.2 9 31 9 21V10L24 4Z"/><path stroke="#d9efff" d="M17 14c8 0 6 20 14 20M31 14c-8 0-6 20-14 20M18 19h12M18 29h12"/><path stroke-width="2.3" d="M24 20v8m-4-4h8"/></svg>`
const complete = (item: PrescriptionDrug) => Boolean(item.dosage && item.frequency && item.duration)
const prescriptionComplete = () => items.length > 0 && items.every(complete)

function stepper() {
  const labels = ['Create prescription', 'Review drug info', 'Test recommendation']
  return `<nav class="stepper" aria-label="Prescription steps">${labels.map((label, index) => {
    const n = index + 1
    const status = n === step ? 'active' : n < step ? 'done' : ''
    return `<div class="step ${status}"><span class="step-number">${n < step ? icon('check') : n}</span><span>${label}</span></div>${n < 3 ? '<div class="step-line"></div>' : ''}`
  }).join('')}</nav>`
}

function render() {
  app.innerHTML = `<main><header><a class="brand" href="#" aria-label="GeneMeds home"><span class="brand-mark">${geneLogo}</span><span>Gene<span>Meds</span></span></a><div class="doctor"><span class="avatar">DR</span><div><strong>Dr. Amelia Carter</strong><small>General Physician</small></div></div></header><section class="page-heading"><div><h1>${step === 1 ? 'Create a new prescription' : step === 2 ? 'Review drug & generic information' : 'Prescription complete'}</h1><p>${step === 1 ? 'Add medicines and treatment directions for your patient.' : step === 2 ? 'Confirm the generic information for the prescribed medicines.' : 'Your prescription has been created and is ready to share.'}</p></div>${step < 3 ? `<div class="step-count">Step <strong>${step}</strong> of 3</div>` : ''}</section>${stepper()}<div class="page-stage step-${step}">${step === 1 ? createStep() : step === 2 ? reviewStep() : successStep()}</div></main>`
  bindEvents()
}

function createStep() {
  const matches = query.trim() ? drugs.filter(d => d.name.toLowerCase().includes(query.toLowerCase())).filter(d => !items.some(item => item.id === d.id)) : []
  return `<section class="card prescription-card"><div class="card-title"><div><h2>Medicines</h2><p>Search and add all medicines prescribed to the patient.</p></div><div class="card-actions"><span class="medicine-count">${items.length} ${items.length === 1 ? 'medicine' : 'medicines'}</span>${items.length ? '<button class="clear-all" id="clear-all">Clear all</button>' : ''}</div></div><div class="search-wrap"><label for="drug-search">Search medicine</label><div class="search-box">${icon('search')}<input id="drug-search" autocomplete="off" placeholder="Start typing a drug name…" value="${query}">${icon('chevron')}</div>${matches.length ? `<div class="results">${matches.map(d => `<button class="result" data-add="${d.id}"><span class="result-plus">${icon('plus')}</span><span><strong>${d.name}</strong><small>${d.strength}</small></span><span class="add-label">Add</span></button>`).join('')}</div>` : query ? '<div class="results empty">No medicines matched your search. Try a generic or brand name.</div>' : ''}</div>${items.length ? `<div class="drug-list">${items.map((item, index) => drugForm(item, index)).join('')}</div>` : `<div class="empty-prescription"><span>${icon('plus')}</span><h3>No medicines added yet</h3><p>Search by medicine, generic, or brand name to begin this prescription.</p></div>`}<footer class="card-footer"><span class="completion-note">${prescriptionComplete() ? 'All treatment details are complete.' : items.length ? 'Complete dosage, frequency, and duration for each medicine.' : 'Add at least one medicine to continue.'}</span><button class="primary" id="submit-prescription" ${prescriptionComplete() ? '' : 'disabled'}>Upload prescription ${icon('arrow')}</button></footer></section>`
}

function drugForm(item: PrescriptionDrug, index: number) {
  return `<article class="drug-form"><div class="drug-row"><div class="pill">${index + 1}</div><div><h3>${item.name}</h3><p>${item.strength}</p></div><span class="detail-status ${complete(item) ? 'complete' : ''}">${complete(item) ? `${icon('check')} Complete` : 'Details needed'}</span><button class="remove" data-remove="${item.id}" aria-label="Remove ${item.name}">${icon('trash')}</button></div><div class="form-grid"><label>Dosage <b>*</b><input data-field="dosage" data-id="${item.id}" placeholder="e.g. 1 tablet" value="${item.dosage}"></label><label>Frequency <b>*</b><select data-field="frequency" data-id="${item.id}"><option value="">Select frequency</option>${['Once daily', 'Twice daily', 'Three times daily', 'Every 6 hours', 'As needed'].map(v => `<option ${item.frequency === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label>Duration <b>*</b><div class="duration"><input data-field="duration" data-id="${item.id}" type="number" min="1" placeholder="0" value="${item.duration}"><span>days</span></div></label><label class="note-field">Note <em>Optional</em><input data-field="note" data-id="${item.id}" placeholder="e.g. Take after food" value="${item.note}"></label></div>${complete(item) ? '' : '<p class="field-help">Dosage, frequency, and duration are required before you can upload.</p>'}</article>`
}

function reviewStep() { return `<section class="card review-card"><div class="card-title"><div><h2>Generic information</h2><p>Review the source and selected gene for every prescribed medicine.</p></div><span class="verified">${icon('check')} Verified data</span></div><div class="review-table"><div class="table-head"><span>DRUG</span><span>GENERIC NAME(S)</span><span>SELECTED GENE</span><span>SOURCE</span></div>${items.map(item => `<article class="table-row"><div><strong>${item.name}</strong><small>${item.strength}</small></div><div class="generic-tags">${item.generics.map(g => `<span>${g}</span>`).join('')}</div><div class="selected">${icon('check')} ${item.selectedGeneric}</div><div class="source">${item.source}</div></article>`).join('')}</div><footer class="card-footer"><button class="secondary" id="back-to-create">Back</button><button class="primary" id="next-step">Continue to recommendations ${icon('arrow')}</button></footer></section>` }

function successStep() { const tests = ['Complete Blood Count (CBC)', 'Liver Function Test (LFT)', 'Kidney Function Test (KFT)']; return `<section class="success-layout"><div class="success-card"><span class="success-icon">${icon('check')}</span><p class="eyebrow">PRESCRIPTION SAVED</p><h2>Prescription created successfully</h2><p>Prescription <strong>#RX-240719-084</strong> has been saved for your patient. You can now share it or start a new one.</p><button class="primary" id="new-prescription">Create another prescription ${icon('plus')}</button></div><div class="card test-card"><div class="test-heading"><div><span class="test-icon">⌁</span><h2>Suggested tests</h2><p>Recommendations based on the medicines in this prescription.</p></div><span class="recommendation">${icon('check')} Recommended</span></div><div class="test-list">${tests.map((test, i) => `<div class="test"><span>${i + 1}</span><div><strong>${test}</strong><p>${i === 0 ? 'Baseline assessment before treatment.' : i === 1 ? 'Recommended for medication monitoring.' : 'Suggested to assess renal function.'}</p></div></div>`).join('')}</div><p class="disclaimer">These are clinical suggestions only. Use your professional judgement when ordering investigations.</p></div></section>` }

function bindEvents() {
  document.querySelector<HTMLInputElement>('#drug-search')?.addEventListener('input', e => { query = (e.target as HTMLInputElement).value; render() })
  document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach(btn => btn.addEventListener('click', () => { const drug = drugs.find(d => d.id === Number(btn.dataset.add)); if (drug) items.push({ ...drug, dosage: '', frequency: '', duration: '', note: '', selectedGeneric: drug.generics[0] }); query = ''; render() }))
  document.querySelectorAll<HTMLButtonElement>('[data-remove]').forEach(btn => btn.addEventListener('click', () => { items = items.filter(i => i.id !== Number(btn.dataset.remove)); render() }))
  document.querySelector<HTMLButtonElement>('#clear-all')?.addEventListener('click', () => { if (window.confirm('Clear all medicines from this prescription?')) { items = []; render() } })
  document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-field]').forEach(el => el.addEventListener('input', () => { const item = items.find(i => i.id === Number(el.dataset.id)); const field = el.dataset.field as keyof Pick<PrescriptionDrug, 'dosage' | 'frequency' | 'duration' | 'note'>; if (item && field) { item[field] = el.value; updatePrescriptionProgress(item) } }))
  document.querySelector<HTMLButtonElement>('#submit-prescription')?.addEventListener('click', () => { if (!prescriptionComplete()) return; submitted = true; step = 2; render() })
  document.querySelector<HTMLButtonElement>('#back-to-create')?.addEventListener('click', () => { step = 1; render() })
  document.querySelector<HTMLButtonElement>('#next-step')?.addEventListener('click', () => { if (submitted) { step = 3; render() } })
  document.querySelector<HTMLButtonElement>('#new-prescription')?.addEventListener('click', () => { step = 1; items = []; submitted = false; render() })
}

function updatePrescriptionProgress(item: PrescriptionDrug) {
  const form = document.querySelector<HTMLElement>(`[data-remove="${item.id}"]`)?.closest<HTMLElement>('.drug-form')
  const status = form?.querySelector<HTMLElement>('.detail-status')
  const help = form?.querySelector<HTMLElement>('.field-help')
  if (status) {
    status.classList.toggle('complete', complete(item))
    status.innerHTML = complete(item) ? `${icon('check')} Complete` : 'Details needed'
  }
  if (help) help.style.display = complete(item) ? 'none' : ''
  const upload = document.querySelector<HTMLButtonElement>('#submit-prescription')
  const note = document.querySelector<HTMLElement>('.completion-note')
  if (upload) upload.disabled = !prescriptionComplete()
  if (note) note.textContent = prescriptionComplete() ? 'All treatment details are complete.' : 'Complete dosage, frequency, and duration for each medicine.'
}

render()
