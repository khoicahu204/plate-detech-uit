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

  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setVideoSrc(url)
      setVerificationResult(null)
      setPlateNumber('')
      setCapturedImageURL(null)
    }
  }

  const handleCombinedAction = async () => {
    // 1. Validation
    if (!cardId) {
      alert("Vui lòng nhập Card ID trước!")
      return
    }
    if (!videoRef.current) {
      alert("Vui lòng upload video!")
      return
    }

    setLoading(true)
    setVerificationResult(null)
    setPlateNumber('')

    try {
      // 2. Capture Frame
      const video = videoRef.current
      const canvas = canvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight)

      // Convert to Blob
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg'))
      setCapturedBlob(blob)
      setCapturedImageURL(URL.createObjectURL(blob))

      // 3. Detect Plate
      const formData = new FormData()
      formData.append('file', blob, 'capture.jpg')

      // Assuming backend runs on port 8000
      const detectResponse = await axios.post('http://localhost:8000/detect', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      const detectedPlate = detectResponse.data.plate_number
      setPlateNumber(detectedPlate)

      // 4. Verify
      const verifyResponse = await axios.post('http://localhost:8000/verify', {
        card_id: cardId,
        detected_plate: detectedPlate
      })
      setVerificationResult(verifyResponse.data)

    } catch (error) {
      console.error("Process failed:", error)
      alert("Lỗi xử lý: " + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const resetProcess = () => {
    setCapturedBlob(null)
    setCapturedImageURL(null)
    setPlateNumber('')
    setVerificationResult(null)
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-blue-800">Smart Parking Simulation</h1>
        <p className="text-gray-600 mt-2">Hệ thống mô phỏng kiểm soát xe ra vào</p>
      </header>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Left Column: Input & Video */}
        <div className="bg-white p-6 rounded-xl shadow-lg flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-gray-700">1. Nhập liệu & Video</h2>

          {/* Card ID Input - Moved to top for better flow */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mã Thẻ (Card ID)</label>
            <input
              type="text"
              value={cardId}
              onChange={(e) => setCardId(e.target.value)}
              placeholder="VD: CARD_001, CARD_002..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              *Data mẫu: CARD_001 (59P1-12345), CARD_003 (67AB07289 - Châu Anh Khôi)
            </p>
          </div>

          {/* Video Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Video Giám sát</label>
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

          {/* Video Player */}
          <div className="relative bg-black rounded-lg overflow-hidden aspect-video flex items-center justify-center">
            {videoSrc ? (
              <video
                ref={videoRef}
                src={videoSrc}
                controls
                className="w-full h-full object-contain"
              />
            ) : (
              <p className="text-gray-500">Vui lòng chọn video</p>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          {/* Action Button */}
          <button
            onClick={handleCombinedAction}
            disabled={!videoSrc || loading || !cardId}
            className={`w-full py-4 rounded-lg font-bold text-white text-lg transition-all transform hover:scale-[1.02]
              ${(!videoSrc || !cardId || loading)
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-xl'}`}
          >
            {loading ? "⏳ Đang xử lý..." : "💳 MÔ PHỎNG QUẸT THẺ"}
          </button>

        </div>

        {/* Right Column: Results */}
        <div className="flex flex-col gap-6">

          {/* Captured Image Preview */}
          {capturedImageURL && (
            <div className="bg-white p-6 rounded-xl shadow-lg animate-fade-in">
              <h2 className="text-xl font-semibold mb-4 text-gray-700">2. Ảnh chụp & Biển số</h2>
              <div className="flex gap-4 items-start">
                <img src={capturedImageURL} alt="Captured" className="w-1/2 rounded border shadow-sm" />
                <div className="w-1/2">
                  <p className="text-sm text-gray-500 mb-1">Biển số nhận diện:</p>
                  <div className="text-2xl font-mono font-bold text-gray-800 break-all p-2 bg-gray-100 rounded">
                    {plateNumber || "..."}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Verification Result */}
          {verificationResult && (
            <div className={`p-8 rounded-xl shadow-2xl text-center transform transition-all scale-100 animate-slide-up
                  ${verificationResult.allow ? 'bg-green-100 border-4 border-green-500' : 'bg-red-100 border-4 border-red-500'}`}>

              <div className="text-7xl mb-4">
                {verificationResult.allow ? '✅' : '⛔'}
              </div>

              <h3 className={`text-4xl font-bold mb-2 ${verificationResult.allow ? 'text-green-800' : 'text-red-800'}`}>
                {verificationResult.allow ? 'MỜI VÀO' : 'KHÔNG CHO PHÉP'}
              </h3>

              <p className="text-xl text-gray-800 font-medium mb-4">{verificationResult.message}</p>

              {verificationResult.details && (
                <div className="mt-4 text-left bg-white/60 p-5 rounded-lg text-gray-700 shadow-inner">
                  <p className="border-b border-gray-300 pb-2 mb-2"><strong>Thông tin chủ xe:</strong></p>
                  <p>👤 <strong>Tên:</strong> {verificationResult.details.owner}</p>
                  <p>🚗 <strong>Biển số ĐK:</strong> {verificationResult.details.plate}</p>
                  <p>💰 <strong>Số dư:</strong> <span className="font-mono">{verificationResult.details.balance.toLocaleString()} VNĐ</span></p>
                </div>
              )}
            </div>
          )}

          {!capturedImageURL && !verificationResult && (
            <div className="flex-1 flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-300 rounded-xl">
              <p>Kết quả sẽ hiển thị ở đây</p>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default App
