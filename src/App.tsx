import { useEffect, useState } from "react";

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function App() {
  const targetDate = new Date("2026-04-12T00:00:00").getTime();

  const calculateTimeLeft = () => {
    const difference = targetDate - new Date().getTime();
    let timeLeft = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }

    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState<Partial<TimeLeft>>(calculateTimeLeft());
  // const [email, setEmail] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // const handleSubmit = (e: any) => {
  //   e.preventDefault();
  //   alert(`Subscribed with: ${email}`);
  //   setEmail("");
  // };

  return (
   <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🚧 Coming Soon</h1>
        <p style={styles.subtitle}>
          We're working hard to launch something amazing.
        </p>

        <div style={styles.timer}>
          {Object.keys(timeLeft).length > 0 ? (Object.entries(timeLeft) as [keyof TimeLeft, number][]).map(
            ([unit, value]) => (
              <div key={unit} style={styles.timeBox}>
                <span style={styles.time}>{value}</span>
                <span style={styles.label}>{unit}</span>
              </div>
            )
          ) : (
            <span>🎉 We're Live!</span>
          )}
        </div>

        {/* <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            required
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />
          <button type="submit" style={styles.button}>
            Notify Me
          </button>
        </form> */}
      </div>
    </div>
  )
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    color: "#fff",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    textAlign: "center",
    padding: "40px",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.1)",
    backdropFilter: "blur(10px)",
    boxShadow: "0 8px 30px rgba(0,0,0,0.2)",
  },
  title: {
    fontSize: "2.5rem",
    marginBottom: "10px",
  },
  subtitle: {
    marginBottom: "30px",
    opacity: 0.9,
  },
  timer: {
    display: "flex",
    justifyContent: "center",
    gap: "15px",
    marginBottom: "30px",
  },
  timeBox: {
    textAlign: "center",
  },
  time: {
    fontSize: "2rem",
    fontWeight: "bold",
  },
  label: {
    display: "block",
    fontSize: "0.8rem",
    opacity: 0.8,
  },
  form: {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
  },
  input: {
    padding: "10px",
    borderRadius: "6px",
    border: "none",
    outline: "none",
  },
  button: {
    padding: "10px 16px",
    borderRadius: "6px",
    border: "none",
    background: "#ff7a18",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default App
