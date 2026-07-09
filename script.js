let mediaRecorder;
let recordedChunks = [];
let recordedBlob;
let screenStream;

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const stopBtn = document.getElementById("stopBtn");
const downloadBtn = document.getElementById("downloadBtn");
const preview = document.getElementById("preview");
const statusText = document.getElementById("statusText");

startBtn.addEventListener("click", startRecording);
pauseBtn.addEventListener("click", pauseResumeRecording);
stopBtn.addEventListener("click", stopRecording);
downloadBtn.addEventListener("click", downloadRecording);

async function startRecording() {

    try {

        recordedChunks = [];
        downloadBtn.style.display = "none";

        screenStream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true
        });

        mediaRecorder = new MediaRecorder(screenStream);

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };

        mediaRecorder.onstop = () => {

            recordedBlob = new Blob(recordedChunks, {
                type: "video/webm"
            });

            const videoURL = URL.createObjectURL(recordedBlob);

            preview.src = videoURL;

            downloadBtn.style.display = "inline-block";

            statusText.textContent = "Recording Stopped";
        };

        mediaRecorder.start();

        statusText.textContent = "Recording...";

        startBtn.disabled = true;
        pauseBtn.disabled = false;
        stopBtn.disabled = false;

    } catch (error) {

        console.error(error);

        alert(
            "Screen recording permission denied or not supported."
        );
    }
}

function pauseResumeRecording() {

    if (!mediaRecorder) return;

    if (mediaRecorder.state === "recording") {

        mediaRecorder.pause();

        pauseBtn.textContent = "RESUME";

        statusText.textContent = "Paused";

    } else if (mediaRecorder.state === "paused") {

        mediaRecorder.resume();

        pauseBtn.textContent = "PAUSE";

        statusText.textContent = "Recording...";
    }
}

function stopRecording() {

    if (!mediaRecorder) return;

    mediaRecorder.stop();

    screenStream.getTracks().forEach(track => {
        track.stop();
    });

    startBtn.disabled = false;
    pauseBtn.disabled = true;
    stopBtn.disabled = true;

    pauseBtn.textContent = "PAUSE";
}

function downloadRecording() {

    if (!recordedBlob) return;

    const url = URL.createObjectURL(recordedBlob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "screen-recording.webm";

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);
}