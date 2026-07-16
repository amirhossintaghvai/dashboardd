import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

export default function ProgressBar() {
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    let isMounted = true;
    setVisible(true);
    setOpacity(1);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((oldProgress) => {
        if (oldProgress >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            if (isMounted) setOpacity(0);
            setTimeout(() => {
              if (isMounted) setVisible(false);
              if (isMounted) setProgress(0);
            }, 300);
          }, 100);
          return 100;
        }
        return oldProgress + 5;
      });
    }, 20);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [location]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "4px",
        zIndex: 9999,
        opacity: opacity,
        transition: "opacity 0.3s ease",
      }}
    >
      <div
        style={{
          width: `${progress}%`,
          height: "100%",
          backgroundColor: "#C85CFF",
          transition: "width 0.3s linear",
        }}
      />
    </div>
  );
}
