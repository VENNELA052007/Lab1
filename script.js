// Client-side validation with inline error messages and summary display
const form = document.getElementById('admissionForm');
const summary = document.getElementById('summary');
const summaryCard = document.getElementById('summaryCard');
const editBtn = document.getElementById('editBtn');

function clearErrors(formEl){
  formEl.querySelectorAll('small.error').forEach(el=>el.textContent='');
}

function showError(input, message){
  const field = input.closest('.field');
  const err = field?.querySelector('small.error');
  if(err) err.textContent = message;
}

function validateField(input){
  // Use browser validity first
  if(!input) return true;
  if(input.type === 'radio') return true; // handled separately
  if(!input.checkValidity()){
    if(input.validity.valueMissing) return `${getLabel(input)} is required.`;
    if(input.validity.typeMismatch) return `Please enter a valid ${getLabel(input)}.`;
    if(input.validity.patternMismatch) return `Please match the requested format for ${getLabel(input)}.`;
    if(input.validity.rangeUnderflow || input.validity.rangeOverflow) return `${getLabel(input)} must be between ${input.min} and ${input.max}.`;
    return `Invalid ${getLabel(input)}.`;
  }
  // Additional custom checks
  if(input.id === 'photo'){
    if(input.files.length === 0) return 'Please upload a photo.';
    const f = input.files[0];
    if(!f.type.startsWith('image/')) return 'Only image files are allowed.';
  }
  return '';
}

function getLabel(input){
  const label = input.closest('.field')?.querySelector('label');
  if(label) return label.textContent.replace(/\s*\*$/, '').trim();
  return input.name || input.id;
}

form.addEventListener('submit', (e)=>{
  e.preventDefault();
  clearErrors(form);
  let valid = true;

  // Validate all inputs and selects and textareas
  const elements = Array.from(form.querySelectorAll('input,select,textarea'));

  elements.forEach(el=>{
    if(el.type === 'radio') return; // grouped
    const msg = validateField(el);
    if(msg){ valid = false; showError(el,msg); }
  });

  // radio group validation (gender)
  const gender = form.querySelectorAll('input[name=gender]');
  const anyGender = Array.from(gender).some(g=>g.checked);
  if(!anyGender){
    valid = false;
    const radiosField = form.querySelector('input[name=gender]').closest('.field');
    const err = radiosField.querySelector('small.error');
    if(err) err.textContent = 'Please select gender.';
  }

  // If form invalid, focus on first error
  if(!valid){
    const firstErr = form.querySelector('small.error:not(:empty)');
    if(firstErr){
      const focusable = firstErr.closest('.field').querySelector('input,textarea,select');
      focusable?.focus();
    }
    return;
  }

  // Build summary
  const data = new FormData(form);
  const details = {
    'Full Name': data.get('fullName'),
    "Father's Name": data.get('fatherName'),
    'Date of Birth': data.get('dob'),
    'Gender': data.get('gender'),
    'Email': data.get('email'),
    'Mobile': data.get('mobile'),
    'Aadhaar/ID': data.get('aadhaar'),
    'Address': data.get('address'),
    '10th %': data.get('tenth'),
    '12th %': data.get('twelfth'),
    'Course': data.get('course')
  };

  summaryCard.innerHTML = '';
  // Show image preview if available
  const photoFile = form.querySelector('#photo').files[0];
  if(photoFile){
    const img = document.createElement('img');
    img.alt = 'Uploaded photo';
    img.loading = 'lazy';
    summaryCard.appendChild(img);
    const reader = new FileReader();
    reader.onload = ()=> img.src = reader.result;
    reader.readAsDataURL(photoFile);
  }

  Object.entries(details).forEach(([k,v])=>{
    const p = document.createElement('div');
    p.innerHTML = `<strong>${k}:</strong> <span>${escapeHtml(v||'')}</span>`;
    summaryCard.appendChild(p);
  });

  form.hidden = true;
  summary.hidden = false;
});

editBtn?.addEventListener('click', ()=>{
  // show form again to edit
  summary.hidden = true;
  form.hidden = false;
});

// Reset handler to clear errors and summary
form.addEventListener('reset', ()=>{
  setTimeout(()=>{ // allow native reset to complete
    clearErrors(form);
    summary.hidden = true;
    form.hidden = false;
  }, 10);
});

// small utility
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"
  })[c]);
}
