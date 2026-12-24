export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt, aspectRatio } = req.body || {};

  const sampleVideos = [
    '/samples/test_vid.mp4',
    '/samples/test_dynamic_img2vid.mp4',
    '/samples/test_space_vid.mp4',
    '/samples/test_lipsync.mp4'
  ];
  const chosenVideo = sampleVideos[Math.floor(Math.random() * sampleVideos.length)];

  setTimeout(() => {
    res.status(200).json({
      jobId: `job_${Date.now()}`,
      status: 'COMPLETED',
      videoUrl: chosenVideo,
      aspectRatio: aspectRatio || '9:16',
      duration: '15s',
      renderTimeSeconds: 3.2,
      prompt
    });
  }, 1200);
}
