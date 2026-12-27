import { useState } from "react";
import type { PointerEvent } from "react";
import { FiRotateCw } from "react-icons/fi";
import {
  FaGithub,
  FaLinkedin,
  FaEnvelope,
  FaMapMarkerAlt,
  FaGraduationCap,
  FaBrain,
} from "react-icons/fa";

import profile from "../../../assets/about-portrait.webp";
import preview from "../../../assets/portrait-preview.webp";

export default function ProfileCard() {
  const [details, setDetails] = useState(false);

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = event.currentTarget;
    const rect = frame.getBoundingClientRect();
    frame.style.setProperty("--yaw", `${((event.clientX - rect.left) / rect.width - .5) * 14}deg`);
    frame.style.setProperty("--pitch", `${(.5 - (event.clientY - rect.top) / rect.height) * 12}deg`);
  }

  return (
    <aside className="identity" aria-label="Abhinand’s profile">
      <div className="identity-stage" onPointerMove={tilt} onPointerLeave={({currentTarget}) => {
        currentTarget.style.removeProperty("--pitch");
        currentTarget.style.removeProperty("--yaw");
      }}>
        <div className="identity-frame">
          <div className="identity-sides" data-flipped={details}>
            <img src={profile} alt="Illustrated portrait of Abhinand S on a pink background"
              fetchPriority="high" style={{backgroundImage:`url(${preview})`,backgroundSize:"cover"}}
              onError={event=>{if(event.currentTarget.src!==preview)event.currentTarget.src=preview;}}
              width={1020} height={1288} aria-hidden={details} />
            <div className="profile-info" aria-hidden={!details}>
              <h2>Abhinand S</h2>

        <div className="info-row">

          <FaMapMarkerAlt />

          <div>

            <span>Location</span>

            <p>Malappuram, Kerala, India</p>

          </div>

        </div>

        <div className="info-row">

          <FaGraduationCap />

          <div>

            <span>Education</span>

            <p>
              B.Tech Artificial Intelligence &
              Data Science
            </p>

          </div>

        </div>

        <div className="info-row">

          <FaBrain />

          <div>

            <span>Specialization</span>

            <p>
              Generative AI • RAG • Computer Vision
            </p>

          </div>

        </div>

        <div className="info-row">

          <FaEnvelope />

          <div>

            <span>Email</span>

            <p>
              abhinands105@gmail.com
            </p>

          </div>

        </div>

      </div>

          </div>
        </div>
      </div>
      <div className="identity-controls">
        <button type="button" aria-pressed={details} onClick={() => setDetails(!details)}>
          <FiRotateCw /> {details ? "Show portrait" : "Profile details"}
        </button>
        <a href="https://github.com/abhinands105" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FaGithub /></a>
        <a href="https://www.linkedin.com/in/abhinand-s-48154a318" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>
      </div>
    </aside>
  );
}
