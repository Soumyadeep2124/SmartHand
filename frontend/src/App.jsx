
import { useEffect, useState } from "react";
import {
  Activity,
  Bell,
  Clock3,
  HeartPulse,
  Radio,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { io } from "socket.io-client";
import "./App.css";

const API_URL = "http://localhost:6500";

// Format alert date and time
function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Text-to-speech function
function speakAlert(message) {
  if (!("speechSynthesis" in window)) {
    console.error("Text-to-speech is not supported.");
    return;
  }

  if (!message) return;

  // Stop any previous announcement
  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(message);

  speech.lang = "en-IN";
  speech.rate = 0.9;
  speech.pitch = 1;
  speech.volume = 1;

  window.speechSynthesis.speak(speech);
}

function App() {
  const [alerts, setAlerts] = useState([]);
  const [connected, setConnected] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  useEffect(() => {
    let active = true;

    // Fetch previous alerts
    fetch(`${API_URL}/api/alerts`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch alerts");
        }
        return res.json();
      })
      .then((data) => {
        if (active) {
          setAlerts(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => console.error("Alert fetch error:", err));

    // Connect Socket.IO
    const socket = io(API_URL);

    socket.on("connect", () => {
      setConnected(true);
      console.log("Connected to SmartHand server");
    });

    socket.on("disconnect", () => {
      setConnected(false);
      console.log("Disconnected from SmartHand server");
    });

    // Listen for new patient alerts
    socket.on("new-alert", (alert) => {
      console.log("New patient alert:", alert);

      setAlerts((previous) => [alert, ...previous]);

      // Automatically speak the incoming message
      if (voiceEnabled) {
        speakAlert(alert.message);
      }
    });

    return () => {
      active = false;
      socket.disconnect();
      window.speechSynthesis?.cancel();
    };
  }, [voiceEnabled]);

  const latestAlert = alerts[0];

  // Test voice
  const testVoice = () => {
    speakAlert(
      "Smart Hand patient monitoring system is working successfully."
    );
  };

  // Enable or disable voice
  const toggleVoice = () => {
    if (voiceEnabled) {
      window.speechSynthesis?.cancel();
      setVoiceEnabled(false);
    } else {
      setVoiceEnabled(true);
      speakAlert("Voice alerts enabled.");
    }
  };

  return (
    <main className="dashboard">

      {/* TOP NAVBAR */}
      <header className="topbar">
        <a className="brand" href="/" aria-label="SmartHand dashboard home">
          <span className="brand-mark">
            <Activity size={21} strokeWidth={2.5} />
          </span>

          <span className="brand-name">SmartHand</span>
        </a>

        <div className="topbar-actions">

          {/* Voice toggle */}
          <button
            className="voice-test-btn"
            onClick={toggleVoice}
            type="button"
          >
            {voiceEnabled ? (
              <>
                <Volume2 size={17} />
                Voice On
              </>
            ) : (
              <>
                <VolumeX size={17} />
                Voice Off
              </>
            )}
          </button>

          <div className={`connection-status ${connected ? "is-online" : ""}`}>
            <span className="status-dot" />
            {connected ? "System connected" : "System disconnected"}
          </div>
        </div>
      </header>

      {/* PAGE HEADING */}
      <section className="page-heading">
        <div>
          <p className="eyebrow">PATIENT MONITORING</p>

          <h1>Good to see you</h1>

          <p className="page-description">
            A live overview of patient activity and communication.
          </p>
        </div>

        <div className="heading-actions">
          <div className="live-indicator">
            <span className="live-pulse" />
            Live dashboard
          </div>

          <button
            className="voice-test-btn"
            onClick={testVoice}
            type="button"
          >
            <Volume2 size={17} />
            Test Voice
          </button>
        </div>
      </section>

      {/* SUMMARY CARDS */}
      <section className="summary-grid" aria-label="Monitoring summary">

        <article className="summary-card">
          <span className="summary-icon blue-icon">
            <Bell size={19} />
          </span>

          <div>
            <p className="summary-label">Total alerts</p>
            <p className="summary-value">{alerts.length}</p>
          </div>

          <span className="summary-footnote">
            All recorded alerts
          </span>
        </article>

        <article className="summary-card">
          <span className="summary-icon green-icon">
            <HeartPulse size={19} />
          </span>

          <div>
            <p className="summary-label">Patient status</p>
            <p className="summary-value summary-status">
              Monitoring
            </p>
          </div>

          <span className="summary-footnote">
            Patient PATIENT_001
          </span>
        </article>

        <article className="summary-card">
          <span className="summary-icon violet-icon">
            <Radio size={19} />
          </span>

          <div>
            <p className="summary-label">Device connection</p>

            <p className="summary-value summary-status">
              {connected ? "Connected" : "Waiting"}
            </p>
          </div>

          <span className="summary-footnote">
            Smart Hand ESP32
          </span>
        </article>

      </section>

      {/* MAIN CONTENT */}
      <section className="content-grid">

        {/* LATEST ALERT */}
        <article className="panel latest-panel">

          <div className="panel-heading">
            <div>
              <p className="eyebrow">MOST RECENT</p>
              <h2>Latest patient alert</h2>
            </div>

            <span className="panel-icon">
              <Activity size={20} />
            </span>
          </div>

          {latestAlert ? (
            <div className="latest-alert">

              <div className="alert-message">
                {latestAlert.message}
              </div>

              <div className="alert-details">

                <span className="gesture-chip">
                  {latestAlert.gesture}
                </span>

                <span className="alert-time">
                  <Clock3 size={15} />
                  {formatDate(latestAlert.timestamp)}
                </span>

              </div>

            </div>
          ) : (
            <div className="empty-latest">

              <span className="empty-icon">
                <Bell size={22} />
              </span>

              <div>
                <p className="empty-title">
                  All quiet for now
                </p>

                <p className="empty-description">
                  New patient alerts will appear here as soon as they arrive.
                </p>
              </div>

            </div>
          )}

        </article>

        {/* PATIENT INFORMATION */}
        <article className="panel patient-panel">

          <div className="panel-heading">
            <div>
              <p className="eyebrow">OVERVIEW</p>
              <h2>Patient information</h2>
            </div>

            <span className="panel-icon">
              <ShieldCheck size={20} />
            </span>
          </div>

          <div className="patient-profile">

            <span className="patient-avatar">P</span>

            <div>
              <p className="patient-name">
                Patient PATIENT_001
              </p>

              <p className="patient-caption">
                Smart Hand monitoring
              </p>
            </div>

          </div>

          <div className="patient-meta">
            <span>Connected device</span>
            <strong>Smart Hand ESP32</strong>
          </div>

          <div className="patient-meta">
            <span>Monitoring status</span>

            <strong className="monitoring-label">
              <span className="status-dot" />
              Active
            </strong>
          </div>

          <div className="patient-meta">
            <span>Voice notifications</span>

            <strong>
              {voiceEnabled ? "Enabled" : "Disabled"}
            </strong>
          </div>

        </article>

      </section>

      {/* ALERT HISTORY */}
      <section className="panel history-panel">

        <div className="panel-heading history-heading">

          <div>
            <p className="eyebrow">ACTIVITY LOG</p>
            <h2>Patient alert history</h2>
          </div>

          <span className="history-count">
            {alerts.length} {alerts.length === 1 ? "alert" : "alerts"}
          </span>

        </div>

        {alerts.length > 0 ? (

          <div className="table-scroll">

            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Gesture</th>
                  <th>Message</th>
                  <th>Received</th>
                </tr>
              </thead>

              <tbody>
                {alerts.map((alert, index) => (

                  <tr key={alert.id ?? `${alert.timestamp}-${index}`}>

                    <td className="table-patient">
                      {alert.patientId}
                    </td>

                    <td>
                      <span className="gesture-chip">
                        {alert.gesture}
                      </span>
                    </td>

                    <td className="table-message">
                      {alert.message}
                    </td>

                    <td className="table-time">
                      {formatDate(alert.timestamp)}
                    </td>

                  </tr>

                ))}
              </tbody>
            </table>

          </div>

        ) : (

          <div className="empty-history">
            <p>No alerts to display yet.</p>
            <span>Received alerts will be listed here.</span>
          </div>

        )}

      </section>

      {/* FOOTER */}
      <footer className="dashboard-footer">

        <span className="footer-mark">
          <Activity size={14} />
        </span>

        SmartHand Patient Communication

        <span className="footer-separator">·</span>

        Monitoring dashboard

      </footer>

    </main>
  );
}

export default App;
