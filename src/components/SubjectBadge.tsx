import React from 'react';
import { SUBJECT_COLORS } from '../data/simsRegistry';

interface SubjectBadgeProps {
  topic: string;
  size?: number;
  showFrame?: boolean;
  className?: string;
}

/**
 * Hand-crafted technical line-art emblem for each of Tinker Lab's 37 subjects.
 * Replaces generic color dots with recognizable domain instrumentation glyphs.
 */
export const SubjectBadge: React.FC<SubjectBadgeProps> = ({
  topic,
  size = 16,
  showFrame = false,
  className = '',
}) => {
  const color = SUBJECT_COLORS[topic] || '#1D4ED8';

  const renderGlyph = () => {
    switch (topic) {
      case 'Mechanics':
        // Parabolic launch arc + target vector
        return (
          <>
            <path d="M3 18Q11 3 20 15" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
            <circle cx="5" cy="16" r="2.2" fill={color} />
            <path d="M17.5 11.5L21 15.5L16.5 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2.5 20H21.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
          </>
        );
      case 'Electricity':
        // Coil winding + high-voltage spark
        return (
          <>
            <path d="M13 2L7 12.5H12.5L11 22L17.5 11H12L13 2Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" fill="none" />
            <circle cx="5" cy="6" r="1.4" fill="currentColor" opacity="0.6" />
            <circle cx="19" cy="18" r="1.4" fill="currentColor" opacity="0.6" />
          </>
        );
      case 'Computer science':
        // Binary tree / linked graph nodes
        return (
          <>
            <path d="M12 6.5L6.5 15M12 6.5L17.5 15M6.5 15H17.5" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
            <circle cx="12" cy="5.5" r="2.5" stroke={color} strokeWidth="1.9" fill="none" />
            <circle cx="6" cy="16.5" r="2.3" stroke={color} strokeWidth="1.9" fill="none" />
            <circle cx="18" cy="16.5" r="2.3" fill={color} />
          </>
        );
      case 'Mathematics':
        // Precision dividers + right-angle triangle
        return (
          <>
            <path d="M4 19V5L19 19H4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="none" />
            <path d="M4 14.5H8.5V19" stroke={color} strokeWidth="1.7" fill="none" />
            <path d="M13 6C15.5 6 15.5 9.5 18 9.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" fill="none" />
          </>
        );
      case 'Chemistry':
        // Erlenmeyer flask + molecular ring
        return (
          <>
            <path d="M9.5 3.5H14.5M10.5 3.5V9L5.5 18.5C5 19.4 5.7 20.5 6.7 20.5H17.3C18.3 20.5 19 19.4 18.5 18.5L13.5 9V3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M7.5 15.5H16.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <circle cx="10.5" cy="18" r="1" fill={color} />
            <circle cx="14" cy="17.5" r="1.2" fill={color} />
          </>
        );
      case 'Biology':
        // DNA double helix rungs
        return (
          <>
            <path d="M7 3C7 9 17 11 17 17C17 19 16 20.5 15 21M17 3C17 9 7 11 7 17C7 19 8 20.5 9 21" stroke={color} strokeWidth="1.9" strokeLinecap="round" fill="none" />
            <path d="M8.5 6.5H15.5M9.5 12H14.5M8.5 17.5H15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          </>
        );
      case 'Waves & Light':
        // Optical prism dispersing ray
        return (
          <>
            <path d="M12 4L4.5 18.5H19.5L12 4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="none" />
            <path d="M2 12L8.5 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M15.5 11L22 8.5M16.5 13L22 13M17.5 15L22 17.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'Earth & Space':
        // Tilted ringed planet & orbit axis
        return (
          <>
            <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.7" fill="none" />
            <ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(-24 12 12)" stroke={color} strokeWidth="1.8" fill="none" />
            <circle cx="17.5" cy="7.5" r="1.3" fill={color} />
          </>
        );
      case 'Economics':
        // Supply / demand intersection equilibrium
        return (
          <>
            <path d="M4 4V19.5H20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <path d="M6.5 7.5L18 16.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.7" />
            <path d="M6.5 16.5L18 7.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="12.25" cy="12" r="1.8" fill={color} />
          </>
        );
      case 'Human Body':
        // ECG heartbeat waveform
        return (
          <>
            <path d="M2.5 12.5H6.5L9 6.5L12.5 18.5L15.5 10L17.5 12.5H21.5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="12.5" cy="4.2" r="1.3" fill="currentColor" opacity="0.55" />
          </>
        );
      case 'Music & Sound':
        // Acoustic tuning fork & sound arcs
        return (
          <>
            <path d="M8.5 4V10.5C8.5 12.5 10 14 12 14C14 14 15.5 12.5 15.5 10.5V4M12 14V20.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" fill="none" />
            <path d="M5 7C3.8 8.5 3.8 11 5 12.5M19 7C20.2 8.5 20.2 11 19 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          </>
        );
      case 'Environment':
        // Botanical leaf rib & cycle arc
        return (
          <>
            <path d="M5 19C5 10 11 5 19.5 4.5C19 13 14 19 5 19Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" fill="none" />
            <path d="M5 19L14.5 9.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </>
        );
      case 'Technology':
        // Precision silicon microchip & pins
        return (
          <>
            <rect x="6.5" y="6.5" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.7" fill="none" />
            <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" fill={color} />
            <path d="M9.5 3.5V6.5M14.5 3.5V6.5M9.5 17.5V20.5M14.5 17.5V20.5M3.5 9.5H6.5M3.5 14.5H6.5M17.5 9.5H20.5M17.5 14.5H20.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          </>
        );
      case 'Geography':
        // Latitude/longitude globe + meridian needle
        return (
          <>
            <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7" fill="none" />
            <ellipse cx="12" cy="12" rx="3.8" ry="8.5" stroke={color} strokeWidth="1.6" fill="none" />
            <path d="M4 12H20" stroke={color} strokeWidth="1.6" />
          </>
        );
      case 'Nutrition':
        // Cellular energy / balance scale & droplet
        return (
          <>
            <path d="M12 3.5C12 3.5 6.5 10 6.5 14.5C6.5 17.5 9 20 12 20C15 20 17.5 17.5 17.5 14.5C17.5 10 12 3.5 12 3.5Z" stroke={color} strokeWidth="1.8" fill="none" />
            <path d="M9.5 14.5C9.5 16 10.6 17 12 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </>
        );
      case 'Art & Design':
        // Cubic Bezier pen handles & node
        return (
          <>
            <path d="M4.5 18.5C6 8 18 16 19.5 5.5" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M5 7L12 12L19 17" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" opacity="0.65" />
            <circle cx="5" cy="7" r="1.8" fill={color} />
            <circle cx="19" cy="17" r="1.8" fill={color} />
            <rect x="10.2" y="10.2" width="3.6" height="3.6" fill="currentColor" />
          </>
        );
      case 'Brain & Mind':
        // Neural synapse network
        return (
          <>
            <path d="M6.5 8.5L12 5.5L17.5 8.5L16.5 16L12 18.5L7.5 16Z" stroke="currentColor" strokeWidth="1.4" opacity="0.6" fill="none" />
            <path d="M6.5 8.5L16.5 16M17.5 8.5L7.5 16" stroke={color} strokeWidth="1.6" />
            <circle cx="12" cy="5.5" r="1.8" fill={color} />
            <circle cx="6.5" cy="8.5" r="1.5" fill="currentColor" />
            <circle cx="17.5" cy="8.5" r="1.5" fill="currentColor" />
            <circle cx="12" cy="18.5" r="1.8" fill={color} />
          </>
        );
      case 'Sports Science':
        // Precision chronograph + force vector
        return (
          <>
            <circle cx="12" cy="13" r="7" stroke="currentColor" strokeWidth="1.7" fill="none" />
            <path d="M9.5 3.5H14.5M12 13L15.5 9.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="13" r="1.4" fill={color} />
          </>
        );
      case 'Robotics & Control':
        // 2-DOF articulated manipulator arm
        return (
          <>
            <path d="M5 19H19M7 19L10.5 11.5L16.5 7.5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="10.5" cy="11.5" r="1.9" fill="currentColor" />
            <path d="M16.5 7.5L19.5 6M16.5 7.5L18.5 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </>
        );
      case 'Cryptography & Security':
        // Vault keyhole + rotating cipher ring
        return (
          <>
            <rect x="5" y="10.5" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.7" fill="none" />
            <path d="M8 10.5V7.5C8 5.3 9.8 3.5 12 3.5C14.2 3.5 16 5.3 16 7.5V10.5" stroke={color} strokeWidth="1.9" fill="none" />
            <circle cx="12" cy="15.5" r="1.6" fill={color} />
          </>
        );
      case 'Astronomy & Astrophysics':
        // Star diffraction cross + orbital ellipse
        return (
          <>
            <path d="M12 3V21M3 12H21" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
            <path d="M12 5.5L14 10L18.5 12L14 14L12 18.5L10 14L5.5 12L10 10Z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" fill="none" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          </>
        );
      case 'Materials & Engineering':
        // Warren truss triangle girder
        return (
          <>
            <path d="M3 17H21M5 8H19M4 17L8 8L12 17L16 8L20 17" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill="none" />
            <path d="M8 8L12 17L16 8" stroke={color} strokeWidth="2" strokeLinejoin="round" fill="none" />
          </>
        );
      case 'Quantum & Modern Physics':
        // Quantized Bohr / wavepacket orbitals
        return (
          <>
            <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(30 12 12)" stroke={color} strokeWidth="1.7" fill="none" />
            <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-30 12 12)" stroke="currentColor" strokeWidth="1.5" opacity="0.65" fill="none" />
            <circle cx="12" cy="12" r="2" fill={color} />
          </>
        );
      case 'Fluid Dynamics & Aerodynamics':
        // Airfoil cross-section + laminar streamlines
        return (
          <>
            <path d="M3 7.5C8 5.5 15 6.5 21 8.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <path d="M4.5 13C8 9.5 14 11 20 13.5C13 15 7.5 15 4.5 13Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="none" />
            <path d="M3 18H21" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
          </>
        );
      case 'Probability, Games & AI':
        // Normal distribution + expectation node
        return (
          <>
            <path d="M3 18.5C6.5 18.5 8 5.5 12 5.5C16 5.5 17.5 18.5 21 18.5" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M12 5.5V19.5" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" />
            <circle cx="12" cy="12.5" r="1.7" fill={color} />
          </>
        );
      case 'Acoustics & Signal Processing':
        // Harmonic FFT frequency spectrum bars
        return (
          <>
            <path d="M4 17V12M8 17V6M12 17V9M16 17V4.5M20 17V13.5" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
            <path d="M2.5 19.5H21.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </>
        );
      case 'Thermodynamics & Heat':
        // Carnot thermal cycle loop + gradient flame
        return (
          <>
            <path d="M5 17C5 11 9 8 15 7" stroke={color} strokeWidth="1.9" strokeLinecap="round" fill="none" />
            <path d="M19 7C19 13 15 16 9 17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
            <path d="M13 4.5L16.5 7L13.5 9.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="12" cy="12" r="1.7" fill={color} />
          </>
        );
      case 'Optics, Lasers & Photonics':
        // Coherent laser resonator mirrors + beam
        return (
          <>
            <path d="M4.5 5V19M19.5 5V19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M5 12H22" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <path d="M9 8.5L12 12L9 15.5M15 8.5L18 12L15 15.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" fill="none" />
          </>
        );
      case 'Data Science & Machine Learning':
        // Regression scatter + separating hyperplane
        return (
          <>
            <path d="M4 19L20 5" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <circle cx="6.5" cy="9" r="1.7" fill={color} />
            <circle cx="10.5" cy="7" r="1.7" fill={color} />
            <circle cx="14.5" cy="15.5" r="1.7" stroke="currentColor" strokeWidth="1.6" fill="none" />
            <circle cx="18" cy="12.5" r="1.7" stroke="currentColor" strokeWidth="1.6" fill="none" />
          </>
        );
      case 'Biomedical & Neuroengineering':
        // Precision bio-electrode + QRS diagnostic spike
        return (
          <>
            <rect x="3.5" y="4.5" width="17" height="15" rx="3" stroke="currentColor" strokeWidth="1.6" fill="none" />
            <path d="M5.5 12.5H8.5L10.3 7.5L12.5 16.5L14.5 10.5L16 12.5H18.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="17" cy="7.5" r="1.2" fill={color} />
          </>
        );
      case 'Nuclear & Particle Physics':
        // Tokamak / atomic nucleus + trefoil cyclotron rings
        return (
          <>
            <circle cx="12" cy="12" r="2.2" fill={color} />
            <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke={color} strokeWidth="1.6" fill="none" />
            <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" stroke="currentColor" strokeWidth="1.5" opacity="0.7" fill="none" />
            <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" stroke="currentColor" strokeWidth="1.5" opacity="0.7" fill="none" />
          </>
        );
      case 'Architecture & Structural Design':
        // Catenary suspension arch & vertical tension cables
        return (
          <>
            <path d="M3 18.5H21" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M4.5 18.5C6.5 6.5 17.5 6.5 19.5 18.5" stroke={color} strokeWidth="2.1" strokeLinecap="round" fill="none" />
            <path d="M8.5 18.5V10.5M12 18.5V9M15.5 18.5V10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.75" />
          </>
        );
      case 'Renewable Energy & Smart Grids':
        // Wind turbine rotor blades + solar grid bus
        return (
          <>
            <path d="M12 11.5V20.5M8 20.5H16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M12 10.5L12 3.5M12 10.5L18 14.2M12 10.5L6 14.2" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="10.5" r="1.8" fill="currentColor" />
          </>
        );
      case 'Aerospace & Rocketry':
        // Swept orbital rocket vehicle + staging plume
        return (
          <>
            <path d="M12 3C14.8 6.5 15.5 11 15.5 15H8.5C8.5 11 9.2 6.5 12 3Z" stroke={color} strokeWidth="1.8" fill="none" />
            <path d="M8.5 13L5.5 16.5H8.5M15.5 13L18.5 16.5H15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10.2 15.5L12 20.5L13.8 15.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="9.5" r="1.4" fill="currentColor" />
          </>
        );
      case 'Oceanography & Marine Science':
        // Rolling ocean shoaling crest + bathyal sonar depth wave
        return (
          <>
            <path d="M3 10.5C5.5 7 8 7 10.5 10.5C13 14 15.5 14 18 10.5C19.2 8.8 20.2 8.5 21 9.2" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M3 15.5C5.5 13 8 13 10.5 15.5C13 18 15.5 18 18 15.5C19.2 14.4 20.2 14.2 21 14.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" opacity="0.8" />
            <circle cx="12" cy="5.5" r="1.3" fill={color} />
          </>
        );
      case 'Botany & Plant Physiology':
        // Botanical leaf venation + sprouting stem
        return (
          <>
            <path d="M12 20.5V10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M12 13C7 13 4.5 9.5 4.5 5.5C8.5 5.5 12 8 12 13Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" fill="none" />
            <path d="M12 11C12 7 15 4.5 19.5 4.5C19.5 8.5 17 11 12 11Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" fill="none" />
          </>
        );
      case 'Electronics & Microcontrollers':
        // 8-pin IC microcontroller chip + traces
        return (
          <>
            <rect x="7" y="7" width="10" height="10" rx="1.8" stroke={color} strokeWidth="1.8" fill="none" />
            <rect x="10" y="10" width="4" height="4" fill={color} />
            <path d="M4.5 9.5H7M4.5 14.5H7M17 9.5H19.5M17 14.5H19.5M9.5 4.5V7M14.5 4.5V7M9.5 17V19.5M14.5 17V19.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </>
        );
      default:
        return (
          <>
            <circle cx="12" cy="12" r="7" stroke={color} strokeWidth="1.9" fill="none" />
            <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          </>
        );
    }
  };

  if (showFrame) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] shrink-0 transition-transform duration-150 group-hover:scale-105 ${className}`}
        style={{ width: size + 8, height: size + 8 }}
        aria-hidden="true"
      >
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          {renderGlyph()}
        </svg>
      </span>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`shrink-0 text-[var(--ink)] transition-transform duration-150 ${className}`}
      aria-hidden="true"
    >
      {renderGlyph()}
    </svg>
  );
};
