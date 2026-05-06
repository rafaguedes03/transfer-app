const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const selectButton = document.getElementById('selectButton');

const progressContainer = document.getElementById('progressContainer');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');

const fileList = document.getElementById('fileList');
const refreshButton = document.getElementById('refreshButton');

selectButton.addEventListener('click', () => {
    fileInput.click();
});

dropZone.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (event) => {
    uploadFiles(event.target.files);
});

dropZone.addEventListener('dragover', (event) => {

    event.preventDefault();

    dropZone.classList.add(
        'border-blue-500',
        'bg-blue-500/10'
    );
});

dropZone.addEventListener('dragleave', () => {

    dropZone.classList.remove(
        'border-blue-500',
        'bg-blue-500/10'
    );
});

dropZone.addEventListener('drop', (event) => {

    event.preventDefault();

    dropZone.classList.remove(
        'border-blue-500',
        'bg-blue-500/10'
    );

    const files = event.dataTransfer.files;

    uploadFiles(files);
});

async function uploadFiles(files) {

    if (!files.length) return;

    const formData = new FormData();

    for (const file of files) {
        formData.append('files', file);
    }

    progressContainer.classList.remove('hidden');

    const xhr = new XMLHttpRequest();

    xhr.open('POST', '/upload');

    xhr.upload.addEventListener('progress', (event) => {

        if (event.lengthComputable) {

            const percent =
                Math.round((event.loaded / event.total) * 100);

            progressBar.style.width = `${percent}%`;

            progressText.textContent = `${percent}%`;
        }
    });

    xhr.onload = async () => {

        progressBar.style.width = '100%';

        progressText.textContent = '100%';

        await loadFiles();

        setTimeout(() => {

            progressContainer.classList.add('hidden');

            progressBar.style.width = '0%';

            progressText.textContent = '0%';

        }, 1000);
    };

    xhr.send(formData);
}

function formatBytes(bytes) {

    if (bytes === 0) return '0 Bytes';

    const k = 1024;

    const sizes = [
        'Bytes',
        'KB',
        'MB',
        'GB'
    ];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat(
        (bytes / Math.pow(k, i)).toFixed(2)
    ) + ' ' + sizes[i];
}

async function loadFiles() {

    const response = await fetch('/files');

    const files = await response.json();

    fileList.innerHTML = '';

    if (!files.length) {

        fileList.innerHTML = `
            <div class="text-zinc-400">
                Nenhum arquivo enviado
            </div>
        `;

        return;
    }

    files.reverse();

    for (const file of files) {

        const item = document.createElement('div');

        item.className =
            'bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex justify-between items-center';

        item.innerHTML = `
            <div class="overflow-hidden">

                <div class="font-medium truncate">
                    ${file.name}
                </div>

                <div class="text-sm text-zinc-400">
                    ${formatBytes(file.size)}
                </div>

            </div>

            <a
                href="/uploads/${file.name}"
                download
                class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl"
            >
                Download
            </a>
        `;

        fileList.appendChild(item);
    }
}

refreshButton.addEventListener('click', loadFiles);

loadFiles();