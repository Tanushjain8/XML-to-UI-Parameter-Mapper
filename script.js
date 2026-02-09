/**
 * XML to UI Parameter Mapper - Core Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const uploadStatus = document.getElementById('upload-status');
    const editorContainer = document.getElementById('editor-container');
    const uploadSection = document.getElementById('drop-zone');
    const parameterForm = document.getElementById('parameter-form');
    const downloadBtn = document.getElementById('download-btn');
    const resetBtn = document.getElementById('reset-btn');

    let originalXmlDoc = null;
    let fileName = 'config.xml';

    // --- Drag and Drop Handlers ---

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handleFile(file);
    });

    // --- File Handling ---

    function handleFile(file) {
        if (file.type !== 'text/xml' && !file.name.endsWith('.xml')) {
            showStatus('Please upload a valid XML file.', 'error');
            return;
        }

        fileName = file.name;
        const reader = new FileReader();
        reader.onload = (e) => {
            const xmlText = e.target.result;
            parseAndDisplay(xmlText);
        };
        reader.onerror = () => showStatus('Error reading file.', 'error');
        reader.readAsText(file);
    }

    function showStatus(text, type) {
        uploadStatus.textContent = text;
        uploadStatus.className = `status-message status-${type}`;
    }

    // --- XML Parsing & UI Generation ---

    function parseAndDisplay(xmlText) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

        // Check for parsing errors
        const errorNode = xmlDoc.querySelector('parsererror');
        if (errorNode) {
            showStatus('Invalid XML format.', 'error');
            return;
        }

        originalXmlDoc = xmlDoc;
        renderForm(xmlDoc);
        
        uploadSection.classList.add('hidden');
        editorContainer.classList.remove('hidden');
    }

    function renderForm(xmlDoc) {
        parameterForm.innerHTML = '';
        
        // Find groups or parameters at root
        const groups = xmlDoc.querySelectorAll('group');
        
        if (groups.length > 0) {
            groups.forEach(group => {
                const groupDiv = createGroupElement(group);
                parameterForm.appendChild(groupDiv);
            });
        } else {
            // Flat list of parameters
            const parameters = xmlDoc.querySelectorAll('parameter');
            if (parameters.length > 0) {
                const groupDiv = document.createElement('div');
                groupDiv.className = 'parameter-group';
                const contentDiv = document.createElement('div');
                contentDiv.className = 'group-content';
                
                parameters.forEach(param => {
                    contentDiv.appendChild(createParameterElement(param));
                });
                
                groupDiv.appendChild(contentDiv);
                parameterForm.appendChild(groupDiv);
            } else {
                showStatus('No parameters found in XML.', 'error');
                resetToUpload();
            }
        }
    }

    function createGroupElement(groupNode) {
        const groupName = groupNode.getAttribute('name') || 'Unnamed Group';
        const groupDiv = document.createElement('div');
        groupDiv.className = 'parameter-group';

        const title = document.createElement('div');
        title.className = 'group-title';
        title.textContent = groupName;
        groupDiv.appendChild(title);

        const contentDiv = document.createElement('div');
        contentDiv.className = 'group-content';

        const params = groupNode.querySelectorAll('parameter');
        params.forEach(param => {
            contentDiv.appendChild(createParameterElement(param));
        });

        groupDiv.appendChild(contentDiv);
        return groupDiv;
    }

    function createParameterElement(paramNode) {
        const name = paramNode.getAttribute('name') || 'Unknown';
        const value = paramNode.getAttribute('value') || '';
        const unit = paramNode.getAttribute('unit');
        const min = paramNode.getAttribute('min');
        const max = paramNode.getAttribute('max');

        const itemDiv = document.createElement('div');
        itemDiv.className = 'parameter-item';

        const label = document.createElement('label');
        label.className = 'parameter-label';
        label.textContent = name;
        itemDiv.appendChild(label);

        const wrapper = document.createElement('div');
        wrapper.className = 'input-wrapper';

        const input = document.createElement('input');
        input.type = (min || max || !isNaN(parseFloat(value))) ? 'number' : 'text';
        input.value = value;
        input.dataset.paramName = name; // Reference for saving back
        
        if (min) input.min = min;
        if (max) input.max = max;
        if (unit) {
            const unitBadge = document.createElement('span');
            unitBadge.className = 'unit-badge';
            unitBadge.textContent = unit;
            wrapper.appendChild(unitBadge);
        }

        // Real-time validation
        input.addEventListener('input', () => {
            validateInput(input, min, max);
            // Update the actual XML in memory
            paramNode.setAttribute('value', input.value);
        });

        wrapper.appendChild(input);
        itemDiv.appendChild(wrapper);
        return itemDiv;
    }

    function validateInput(input, min, max) {
        if (input.type === 'number') {
            const val = parseFloat(input.value);
            let isValid = true;
            if (min && val < parseFloat(min)) isValid = false;
            if (max && val > parseFloat(max)) isValid = false;
            
            input.style.borderColor = isValid ? '' : 'var(--error)';
        }
    }

    // --- Actions ---

    downloadBtn.addEventListener('click', () => {
        if (!originalXmlDoc) return;

        const serializer = new XMLSerializer();
        const xmlString = serializer.serializeToString(originalXmlDoc);
        const blob = new Blob([xmlString], { type: 'text/xml' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `updated_${fileName}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    resetBtn.addEventListener('click', resetToUpload);

    function resetToUpload() {
        originalXmlDoc = null;
        fileInput.value = '';
        uploadStatus.textContent = '';
        uploadSection.classList.remove('hidden');
        editorContainer.classList.add('hidden');
    }
});
