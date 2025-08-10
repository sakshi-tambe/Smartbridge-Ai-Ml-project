// Form validation and interactivity for PMSM Temperature Prediction
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('prediction-form');
    const inputs = form.querySelectorAll('input[type="number"]');
    const resultSection = document.getElementById('prediction-result');
    
    // Input validation
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            validateInput(this);
        });
    });
    
    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            submitPrediction();
        }
    });
    
    function validateInput(input) {
        const value = parseFloat(input.value);
        const min = parseFloat(input.getAttribute('min') || '-Infinity');
        const max = parseFloat(input.getAttribute('max') || 'Infinity');
        
        if (isNaN(value)) {
            setInputError(input, 'Please enter a valid number');
            return false;
        }
        
        if (value < min) {
            setInputError(input, `Value must be greater than ${min}`);
            return false;
        }
        
        if (value > max) {
            setInputError(input, `Value must be less than ${max}`);
            return false;
        }
        
        clearInputError(input);
        return true;
    }
    
    function setInputError(input, message) {
        const formGroup = input.closest('.form-group');
        const errorDiv = formGroup.querySelector('.error-message') || createErrorDiv();
        formGroup.classList.add('has-error');
        errorDiv.textContent = message;
        formGroup.appendChild(errorDiv);
    }
    
    function clearInputError(input) {
        const formGroup = input.closest('.form-group');
        const errorDiv = formGroup.querySelector('.error-message');
        formGroup.classList.remove('has-error');
        if (errorDiv) {
            errorDiv.remove();
        }
    }
    
    function createErrorDiv() {
        const div = document.createElement('div');
        div.className = 'error-message text-danger mt-1';
        return div;
    }
    
    function validateForm() {
        let isValid = true;
        inputs.forEach(input => {
            if (!validateInput(input)) {
                isValid = false;
            }
        });
        return isValid;
    }
    
    async function submitPrediction() {
        const submitButton = form.querySelector('button[type="submit"]');
        const formData = new FormData(form);
        const data = {};
        
        // Convert FormData to object with proper number conversion
        formData.forEach((value, key) => {
            data[key] = parseFloat(value);
        });
        
        showLoading(submitButton);
        
        try {
            const response = await fetch('/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                showPredictionResult(result.temperature);
            } else {
                showError(result.error || 'An error occurred during prediction');
            }
        } catch (error) {
            showError('Network error or server is unreachable');
        } finally {
            hideLoading(submitButton);
        }
    }
    
    function showPredictionResult(temperature) {
        resultSection.innerHTML = `
            <div class="prediction-result success">
                <h3>Predicted Rotor Temperature</h3>
                <div class="prediction-value">${temperature.toFixed(2)}°C</div>
                <p class="text-muted">This prediction is based on the provided motor parameters</p>
            </div>
        `;
        resultSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    function showError(message) {
        resultSection.innerHTML = `
            <div class="prediction-result error">
                <h3>Error</h3>
                <p class="text-danger">${message}</p>
            </div>
        `;
        resultSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Add loading indicators
    function showLoading(button) {
        button.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processing...';
        button.disabled = true;
    }
    
    function hideLoading(button) {
        button.innerHTML = '<img src="/static/img/temp-icon.svg" alt="" width="20" height="20" class="me-2">Predict Temperature';
        button.disabled = false;
    }
});

// Reset form function (called from HTML)
function resetForm() {
    const form = document.getElementById('prediction-form');
    const resultSection = document.getElementById('prediction-result');
    
    form.reset();
    resultSection.innerHTML = '';
    
    // Reset to default values
    document.getElementById('ambient').value = '25.0';
    document.getElementById('coolant').value = '30.0';
    document.getElementById('u_d').value = '15.0';
    document.getElementById('u_q').value = '15.0';
    document.getElementById('motor_speed').value = '3000';
    document.getElementById('i_d').value = '10.0';
    document.getElementById('i_q').value = '10.0';
});
