
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import "./App.css";

const API_URL = "http://localhost:6500";

function App() {

  const [alerts, setAlerts] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {

    // Load previous alerts
    fetch(`${API_URL}/api/alerts`)
      .then(res => res.json())
      .then(data => setAlerts(data))
      .catch(err => console.error(err));

    // Connect to Socket.IO
    const socket = io(API_URL);

    socket.on("connect", () => {
      setConnected(true);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    // Receive new patient messages
    socket.on("new-alert", (alert) => {

      setAlerts(previous => [
        alert,
        ...previous
      ]);

    });

    return () => {
      socket.disconnect();
    };

  }, []);

  const latestAlert = alerts[0];

  return (

    <div className="dashboard">

      <header>
        <div>
          <h1>Smart Hand Monitoring</h1>
          <p>IoT Patient Communication System</p>
        </div>

        <span className={connected ? "online" : "offline"}>
          {connected ? "● Server Connected" : "● Disconnected"}
        </span>
      </header>

      <section className="patient-card">
        <h2>Patient Information</h2>
        <p>Patient ID: PATIENT_001</p>
        <p>Device: Smart Hand ESP32</p>
        <p>Status: Monitoring</p>
      </section>

      <section className="alert-card">

        <h2>Latest Patient Alert</h2>

        {latestAlert ? (
          <>
            <h1>{latestAlert.message}</h1>

            <p>Gesture: {latestAlert.gesture}</p>

            <p>
              Time: {new Date(
                latestAlert.timestamp
              ).toLocaleString()}
            </p>
          </>
        ) : (
          <h3>No patient alerts received</h3>
        )}

      </section>

      <section className="history">

        <h2>Patient Alert History</h2>

        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Gesture</th>
              <th>Message</th>
              <th>Time</th>
            </tr>
          </thead>

          <tbody>

            {alerts.map(alert => (

              <tr key={alert.id}>
                <td>{alert.patientId}</td>
                <td>{alert.gesture}</td>
                <td>{alert.message}</td>
                <td>
                  {new Date(
                    alert.timestamp
                  ).toLocaleTimeString()}
                </td>
              </tr>

            ))}

          </tbody>
        </table>

      </section>

    </div>
  );
}

export default App;
