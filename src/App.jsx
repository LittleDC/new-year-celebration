import { useEffect, useRef, useState } from "react"
import "./App.css"

function App() {
  const fireworksRef = useRef(null)
  const [localIP, setLocalIP] = useState("获取中...")

  // 获取本地IP地址
  useEffect(() => {
    let ipFound = false

    const getLocalIP = () => {
      const RTCPeerConnection = window.RTCPeerConnection || window.mozRTCPeerConnection || window.webkitRTCPeerConnection

      if (!RTCPeerConnection) {
        setLocalIP("不支持WebRTC")
        return
      }

      const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      })

      pc.createDataChannel("")

      pc.onicecandidate = (event) => {
        if (event.candidate && !ipFound) {
          const candidate = event.candidate.candidate
          const match = candidate.match(/([0-9]{1,3}(\.[0-9]{1,3}){3})/)
          if (match) {
            const ip = match[1]
            // 过滤掉127.0.0.1和169.254.x.x（链路本地地址）
            if (ip && !ip.startsWith("127.") && !ip.startsWith("169.254.")) {
              ipFound = true
              setLocalIP(ip)
              pc.close()
            }
          }
        }
      }

      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer))
        .catch((err) => {
          console.error("获取IP失败:", err)
          if (!ipFound) {
            setLocalIP("获取失败")
          }
        })

      // 超时处理
      setTimeout(() => {
        if (!ipFound) {
          setLocalIP("获取超时")
          pc.close()
        }
      }, 5000)
    }

    getLocalIP()
  }, [])

  useEffect(() => {
    const colors = ["#FFD700", "#FF6B6B", "#4ECDC4", "#FFE66D", "#FF6B9D", "#C44569", "#F8B500"]

    // 创建烟花效果
    const createFirework = (x, y) => {
      if (!fireworksRef.current) return

      const firework = document.createElement("div")
      firework.className = "firework"
      firework.style.left = x + "px"
      firework.style.top = y + "px"
      firework.style.background = colors[Math.floor(Math.random() * colors.length)]
      fireworksRef.current.appendChild(firework)

      // 创建粒子
      const particleCount = 30
      for (let i = 0; i < particleCount; i++) {
        setTimeout(() => {
          if (!fireworksRef.current) return

          const particle = document.createElement("div")
          particle.className = "particle"
          particle.style.left = x + "px"
          particle.style.top = y + "px"
          particle.style.background = colors[Math.floor(Math.random() * colors.length)]

          const angle = (Math.PI * 2 * i) / particleCount
          const velocity = 50 + Math.random() * 50
          const vx = Math.cos(angle) * velocity
          const vy = Math.sin(angle) * velocity

          particle.style.transform = `translate(${vx}px, ${vy}px)`
          particle.style.animation = "particleMove 1s ease-out forwards"

          fireworksRef.current.appendChild(particle)

          setTimeout(() => {
            if (particle.parentNode) {
              particle.remove()
            }
          }, 1000)
        }, i * 10)
      }

      setTimeout(() => {
        if (firework.parentNode) {
          firework.remove()
        }
      }, 1000)
    }

    // 定期创建烟花
    const fireworkInterval = setInterval(() => {
      const x = Math.random() * window.innerWidth
      const y = Math.random() * window.innerHeight * 0.6
      createFirework(x, y)
    }, 2000)

    // 点击创建烟花
    const handleClick = (e) => {
      createFirework(e.clientX, e.clientY)
    }
    window.addEventListener("click", handleClick)

    // 创建雪花
    const createSnowflake = () => {
      const snowflake = document.createElement("div")
      snowflake.className = "snowflake"
      snowflake.textContent = "❄"
      snowflake.style.left = Math.random() * 100 + "%"
      snowflake.style.animationDuration = Math.random() * 3 + 2 + "s"
      snowflake.style.animationDelay = Math.random() * 2 + "s"
      document.body.appendChild(snowflake)

      setTimeout(() => {
        if (snowflake.parentNode) {
          snowflake.remove()
        }
      }, 5000)
    }

    // 定期创建雪花
    const snowflakeInterval = setInterval(createSnowflake, 300)

    // 创建闪烁星星
    const createSparkles = () => {
      for (let i = 0; i < 20; i++) {
        const sparkle = document.createElement("div")
        sparkle.className = "sparkle"
        sparkle.style.left = Math.random() * 100 + "%"
        sparkle.style.top = Math.random() * 100 + "%"
        sparkle.style.animationDelay = Math.random() * 2 + "s"
        sparkle.style.animationDuration = Math.random() * 2 + 1 + "s"
        document.body.appendChild(sparkle)
      }
    }

    createSparkles()

    // 清理函数
    return () => {
      clearInterval(fireworkInterval)
      clearInterval(snowflakeInterval)
      window.removeEventListener("click", handleClick)
    }
  }, [])

  return (
    <div className="app">
      <div className="fireworks" ref={fireworksRef}></div>

      <div className="lantern left">🏮</div>
      <div className="lantern right">🏮</div>

      <div className="container">
        <h1 className="title">新年快乐</h1>
        <p className="subtitle">Happy New Year 🎊</p>
        <p className="greeting">愿新的一年，万事如意，心想事成！</p>
        <div className="ip-info">
          <p className="ip-label">本地IP地址:</p>
          <p className="ip-address">{localIP}</p>
        </div>
      </div>
    </div>
  )
}

export default App
