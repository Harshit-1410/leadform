// Google Apps Script URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw2zBv8VtXt2aR5jwDVsLyRmuHYf3VM5MZcDrQJGKX_UQDnsjikT0i18GD5S7Np3vFtfw/exec';

// DOM Elements
const form = document.getElementById('clientForm');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.querySelector('.btn-text');
const btnLoading = document.querySelector('.btn-loading');
const successMessage = document.getElementById('successMessage');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');

// Form Elements
const useClientPhoneCheckbox = document.getElementById('useClientPhone');
const clientPhoneInput = document.getElementById('clientPhone');
const businessPhoneInput = document.getElementById('businessPhone');
const addPhoneBtn = document.getElementById('addPhoneBtn');
const additionalPhonesContainer = document.getElementById('additionalPhones');
const hasLogoYes = document.getElementById('hasLogoYes');
const hasLogoNo = document.getElementById('hasLogoNo');
const logoUploadSection = document.getElementById('logoUploadSection');
const logoFileInput = document.getElementById('logoFile');

// Initialize the form
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
});

function initializeForm() {
    // Phone number functionality
    setupPhoneNumberHandling();
    
    // Logo upload functionality
    setupLogoUpload();
    
    // Form submission
    setupFormSubmission();
    
    // Real-time validation
    setupValidation();
}

// Phone Number Handling
function setupPhoneNumberHandling() {
    // Handle "use client phone as business phone" checkbox
    useClientPhoneCheckbox.addEventListener('change', function() {
        if (this.checked) {
            businessPhoneInput.value = clientPhoneInput.value;
            businessPhoneInput.disabled = true;
            businessPhoneInput.style.opacity = '0.6';
        } else {
            businessPhoneInput.disabled = false;
            businessPhoneInput.style.opacity = '1';
        }
    });

    // Auto-fill business phone when client phone changes
    clientPhoneInput.addEventListener('input', function() {
        if (useClientPhoneCheckbox.checked) {
            businessPhoneInput.value = this.value;
        }
    });

    // Add additional phone numbers
    addPhoneBtn.addEventListener('click', addAdditionalPhone);
}

function addAdditionalPhone() {
    const phoneDiv = document.createElement('div');
    phoneDiv.className = 'additional-phone';
    
    const phoneInput = document.createElement('input');
    phoneInput.type = 'tel';
    phoneInput.placeholder = 'Additional phone number';
    phoneInput.name = 'additionalPhone';
    
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-phone';
    removeBtn.textContent = 'Remove';
    removeBtn.onclick = function() {
        phoneDiv.remove();
    };
    
    phoneDiv.appendChild(phoneInput);
    phoneDiv.appendChild(removeBtn);
    additionalPhonesContainer.appendChild(phoneDiv);
}

// Logo Upload Handling
function setupLogoUpload() {
    hasLogoYes.addEventListener('change', function() {
        if (this.checked) {
            logoUploadSection.style.display = 'block';
            logoFileInput.required = true;
        }
    });

    hasLogoNo.addEventListener('change', function() {
        if (this.checked) {
            logoUploadSection.style.display = 'none';
            logoFileInput.required = false;
            logoFileInput.value = '';
        }
    });

    // File size validation
    logoFileInput.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            const maxSize = 5 * 1024 * 1024; // 5MB
            if (file.size > maxSize) {
                alert('File size must be less than 5MB');
                this.value = '';
            }
        }
    });
}

// Form Submission
function setupFormSubmission() {
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        await submitForm();
    });
}

async function submitForm() {
    try {
        // Show loading state
        setLoadingState(true);
        
        // Collect form data
        const formData = collectFormData();
        
        // Send to Google Apps Script
        const response = await sendToGoogleScript(formData);
        
        if (response.success) {
            showSuccessMessage();
            form.reset();
            resetFormState();
        } else {
            throw new Error(response.message || 'Submission failed');
        }
        
    } catch (error) {
        console.error('Form submission error:', error);
        showErrorMessage(error.message || 'An error occurred while submitting the form. Please try again.');
    } finally {
        setLoadingState(false);
    }
}

function collectFormData() {
    const formData = new FormData();
    
    // Basic form fields
    const fields = [
        'clientName', 'businessName', 'clientPhone', 'businessPhone', 
        'email', 'budget', 'projectInfo'
    ];
    
    fields.forEach(field => {
        const element = document.getElementById(field);
        if (element && element.value.trim()) {
            formData.append(field, element.value.trim());
        }
    });
    
    // Website types (checkboxes)
    const websiteTypes = document.querySelectorAll('input[name="websiteType"]:checked');
    const selectedTypes = Array.from(websiteTypes).map(cb => cb.value);
    if (selectedTypes.length > 0) {
        formData.append('websiteTypes', selectedTypes.join(', '));
    }
    
    // Logo information
    const hasLogo = document.querySelector('input[name="hasLogo"]:checked');
    if (hasLogo) {
        formData.append('hasLogo', hasLogo.value);
        
        if (hasLogo.value === 'yes' && logoFileInput.files[0]) {
            formData.append('logoFile', logoFileInput.files[0]);
        }
    }
    
    // Additional phone numbers
    const additionalPhones = document.querySelectorAll('.additional-phone input');
    const phoneNumbers = Array.from(additionalPhones)
        .map(input => input.value.trim())
        .filter(phone => phone.length > 0);
    
    if (phoneNumbers.length > 0) {
        formData.append('additionalPhones', phoneNumbers.join(', '));
    }
    
    // Use client phone as business phone
    if (useClientPhoneCheckbox.checked) {
        formData.append('useClientPhoneAsBusiness', 'true');
    }
    
    // Timestamp
    formData.append('timestamp', new Date().toISOString());
    
    return formData;
}

async function sendToGoogleScript(formData) {
    try {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.text();
        
        // Google Apps Script returns different responses based on success/failure
        if (result.includes('success') || result.includes('Success')) {
            return { success: true };
        } else {
            return { success: false, message: result };
        }
        
    } catch (error) {
        throw new Error('Failed to connect to the server. Please check your internet connection and try again.');
    }
}

// Form Validation
function setupValidation() {
    // Real-time validation for required fields
    const requiredFields = ['clientName', 'businessName', 'clientPhone', 'email'];
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('blur', () => validateField(field));
            field.addEventListener('input', () => clearFieldError(field));
        }
    });
    
    // Email validation
    const emailField = document.getElementById('email');
    if (emailField) {
        emailField.addEventListener('blur', () => validateEmail(emailField));
    }
}

function validateForm() {
    let isValid = true;
    
    // Required fields validation
    const requiredFields = [
        { id: 'clientName', label: 'Client Name' },
        { id: 'businessName', label: 'Business Name' },
        { id: 'clientPhone', label: 'Client Phone Number' },
        { id: 'email', label: 'Email Address' }
    ];
    
    requiredFields.forEach(field => {
        const element = document.getElementById(field.id);
        if (!element.value.trim()) {
            showFieldError(element, `${field.label} is required`);
            isValid = false;
        } else {
            clearFieldError(element);
        }
    });
    
    // Email validation
    const emailField = document.getElementById('email');
    if (emailField.value.trim() && !validateEmail(emailField)) {
        isValid = false;
    }
    
    // Logo validation
    if (hasLogoYes.checked && !logoFileInput.files[0]) {
        showFieldError(logoFileInput, 'Please select a logo file');
        isValid = false;
    }
    
    return isValid;
}

function validateField(field) {
    if (!field.value.trim()) {
        showFieldError(field, 'This field is required');
        return false;
    }
    clearFieldError(field);
    return true;
}

function validateEmail(field) {
    const email = field.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email && !emailRegex.test(email)) {
        showFieldError(field, 'Please enter a valid email address');
        return false;
    }
    clearFieldError(field);
    return true;
}

function showFieldError(field, message) {
    field.classList.add('error');
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(field) {
    field.classList.remove('error');
    const errorMessage = field.parentNode.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.remove();
    }
}

// UI State Management
function setLoadingState(loading) {
    if (loading) {
        submitBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
    } else {
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
    }
}

function showSuccessMessage() {
    successMessage.style.display = 'block';
    setTimeout(() => {
        successMessage.style.display = 'none';
    }, 5000);
}

function showErrorMessage(message) {
    errorText.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

function resetFormState() {
    // Reset phone number handling
    businessPhoneInput.disabled = false;
    businessPhoneInput.style.opacity = '1';
    
    // Reset logo upload
    logoUploadSection.style.display = 'none';
    logoFileInput.required = false;
    
    // Clear additional phones
    additionalPhonesContainer.innerHTML = '';
    
    // Clear any error states
    const errorFields = document.querySelectorAll('.error');
    errorFields.forEach(field => {
        field.classList.remove('error');
    });
    
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(msg => msg.remove());
}

// Utility Functions
function formatPhoneNumber(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 6) {
        value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    } else if (value.length >= 3) {
        value = value.replace(/(\d{3})(\d{0,3})/, '($1) $2');
    }
    input.value = value;
}

// Phone number formatting for better UX
document.addEventListener('DOMContentLoaded', function() {
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function() {
            formatPhoneNumber(this);
        });
    });
});

// Close messages when clicking outside
document.addEventListener('click', function(e) {
    if (e.target === successMessage) {
        successMessage.style.display = 'none';
    }
    if (e.target === errorMessage) {
        errorMessage.style.display = 'none';
    }
});

// Keyboard navigation for accessibility
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        successMessage.style.display = 'none';
        errorMessage.style.display = 'none';
    }
});
