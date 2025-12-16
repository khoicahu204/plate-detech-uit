import { useState, useRef } from 'react'
import axios from 'axios'

function App() {
  const [videoSrc, setVideoSrc] = useState(null)
  const [capturedBlob, setCapturedBlob] = useState(null)
  const [capturedImageURL, setCapturedImageURL] = useState(null)
  const [plateNumber, setPlateNumber] = useState('')
  const [cardId, setCardId] = useState('')
  const [verificationResult, setVerificationResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1) // 1: Upload, 2: Capture/Detect, 3: Verify

  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setVideoSrc(url)
      setStep(1)
      setVerificationResult(null)
      setPlateNumber('')
    }
  }

  const handleCapture = async () => {
    if (!videoRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight)

    canvas.toBlob(async (blob) => {
      setCapturedBlob(blob)
      setCapturedImageURL(URL.createObjectURL(blob))

      // Auto detect
      await detectPlate(blob)
    }, 'image/jpeg')
  }

  const detectPlate = async (blob) => {
    setLoading(true)
    const formData = new FormData()
    formData.append('file', blob, 'capture.jpg')

    try {
      // Assuming backend runs on port 8000
      const response = await axios.post('http://localhost:8000/detect', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      setPlateNumber(response.data.plate_number)
      setStep(2)
      setVerificationResult(null) // Reset previous verification
    } catch (error) {
      console.error("Detection failed:", error)
      alert("Lỗi nhận diện biển số: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async () => {
    if (!cardId || !plateNumber) {
      alert("Vui lòng nhập Card ID và đảm bảo đã nhận diện biển số!")
      return
    }

    setLoading(true)
    try {
      const response = await axios.post('http://localhost:8000/verify', {
        card_id: cardId,
        detected_plate: plateNumber
      })
      setVerificationResult(response.data)
      setStep(3)
    } catch (error) {
      console.error("Verification failed:", error)
      alert("Lỗi kiểm tra: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const resetProcess = () => {
    setCapturedBlob(null)
    setCapturedImageURL(null)
    setPlateNumber('')
    setVerificationResult(null)
    setStep(1)
    // cardId remains for convenience? or clear it? keep it.
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-blue-800">Smart Parking Simulation</h1>
        <p className="text-gray-600 mt-2">Hệ thống mô phỏng kiểm soát xe ra vào</p>
      </header>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Video & Capture */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">1. Camera Feed (Simulation)</h2>

          <div className="mb-4">
            <input
              type="file"
              accept="video/*"
              onChange={handleFileUpload}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100"
            />
          </div>

          <div className="relative bg-black rounded-lg overflow-hidden aspect-video flex items-center justify-center mb-4">
            {videoSrc ? (
              <video
                ref={videoRef}
                src={videoSrc}
                controls
                className="w-full h-full object-contain"
              />
            ) : (
              <p className="text-gray-500">Vui lòng chọn video để bắt đầu</p>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleCapture}
              disabled={!videoSrc || loading}
              className={`flex-1 py-3 rounded-lg font-bold text-white transition-colors
                ${!videoSrc || loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-lg'}`}
            >
              {loading ? "Đang xử lý..." : "BẮT BIỂN SỐ (Capture)"}
            </button>

            {(capturedImageURL || plateNumber) && (
              <button
                onClick={resetProcess}
                className="px-4 py-3 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                🔄
              </button>
            )}

          </div>

          {capturedImageURL && (
            <div className="mt-4 p-4 border rounded bg-gray-50">
              <p className="text-sm text-gray-500 mb-2">Ảnh chụp:</p>
              <img src={capturedImageURL} alt="Captured" className="h-32 object-cover rounded border" />
            </div>
          )}
        </div>

        {/* Right Column: Controls & Results */}
        <div className="flex flex-col gap-6">

          {/* Recognition Result */}
          <div className={`bg-white p-6 rounded-xl shadow-lg transition-all ${step >= 2 ? 'opacity-100' : 'opacity-50'}`}>
            <h2 className="text-xl font-semibold mb-4 text-gray-700">2. Kết quả nhận diện</h2>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Biển số phát hiện</label>
                <input
                  type="text"
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value)} // Allow manual correction
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-2xl font-mono font-bold text-center tracking-wider uppercase"
                  placeholder="--- --"
                />
                <p className="text-xs text-gray-500 mt-1 italic">*Có thể sửa thủ công nếu AI nhận diện sai</p>
              </div>
            </div>
          </div>

          {/* Card Verification */}
          <div className={`bg-white p-6 rounded-xl shadow-lg transition-all ${step >= 2 ? 'opacity-100' : 'opacity-50'}`}>
            <h2 className="text-xl font-semibold mb-4 text-gray-700">3. Quẹt thẻ (Card Verification)</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={cardId}
                onChange={(e) => setCardId(e.target.value)}
                placeholder="Nhập ID thẻ (VD: CARD_001)"
                className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
              />
              <button
                onClick={handleVerify}
                disabled={loading || !plateNumber}
                className="bg-green-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-green-700 disabled:bg-gray-400"
              >
                KIỂM TRA
              </button>
            </div>

            {/* Hints */}
            <div className="mt-4 text-sm text-gray-500 bg-gray-50 p-2 rounded">
              <strong>Data mẫu:</strong> CARD_001 (59P1-12345), CARD_002 (29A1-99999)
            </div>
          </div>

          {/* Final Result / Barrier */}
          {verificationResult && (
            <div className={`p-8 rounded-xl shadow-2xl text-center transform transition-all scale-100 animate-fade-in
                  ${verificationResult.allow ? 'bg-green-100 border-4 border-green-500' : 'bg-red-100 border-4 border-red-500'}`}>

              <div className="text-6xl mb-4">
                {verificationResult.allow ? '✅' : '⛔'}
              </div>

              <h3 className={`text-3xl font-bold mb-2 ${verificationResult.allow ? 'text-green-800' : 'text-red-800'}`}>
                {verificationResult.allow ? 'MỜI VÀO' : 'KHÔNG CHO PHÉP'}
              </h3>

              <p className="text-xl text-gray-800 font-medium">{verificationResult.message}</p>

              {verificationResult.details && (
                <div className="mt-4 text-left bg-white/50 p-4 rounded text-sm">
                  <p><strong>Chủ xe:</strong> {verificationResult.details.owner}</p>
                  <p><strong>Số dư:</strong> {verificationResult.details.balance.toLocaleString()} VNĐ</p>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default App
