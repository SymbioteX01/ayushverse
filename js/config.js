/* ============================================================
   AYUSHVERSE — Configuration
   Real content only. Empty links are rendered as pending,
   never as invented destinations.
   ============================================================ */
(function () {
  'use strict';

  var projects = {
    compass: {
      title: 'Campus Compass',
      kicker: 'Academic project · Algorithms',
      description: 'A smart navigation system for the MIT Academy of Engineering campus. An interactive map and timetable viewer that finds routes between buildings and rooms using A* and Dijkstra\'s algorithm, built as a working browser demo.',
      tags: ['Pathfinding', 'A* search', 'Dijkstra', 'Timetable'],
      stack: ['HTML', 'CSS', 'JavaScript'],
      links: [
        { label: 'Live demo', href: 'assets/projects/campus-compass.html', external: true }
      ],
      note: 'Runs as a standalone browser demo inside this portfolio. No public repository is linked yet.',
      cover: 'compass'
    },
    datathon: {
      title: 'Datathon 2026',
      kicker: 'Competition · Data',
      description: 'Participated as Team ASAP in Datathon 2026, organized by MIT Academy of Engineering with the GirlScript Club. The team analysed a real-world dataset and presented data-driven findings within a strict time limit.',
      tags: ['Data analysis', 'Visualization', 'Teamwork'],
      stack: ['Python', 'Pandas'],
      links: [
        { label: 'Certificate (PDF)', href: 'assets/documents/datathon.pdf', external: true }
      ],
      note: 'Competition record from MITAOE Datathon 2026. The linked certificate is the primary public document.',
      cover: 'datathon'
    },
    campus: {
      title: 'Campus Club Hub',
      kicker: 'Web platform · Community',
      description: 'A centralized campus platform for discovering clubs, managing memberships and organizing events — designed to give student communities one clear place to coordinate.',
      tags: ['Club discovery', 'Memberships', 'Events'],
      stack: [],
      links: [],
      note: 'A web platform concept for campus clubs, memberships and events. No public build or repository is linked yet.',
      cover: 'campus'
    },
    netpulse: {
      title: 'NetPulse',
      kicker: 'AI · Networking · Concept',
      description: 'An AI-powered network diagnostics concept that identifies connectivity issues, finds root causes and suggests troubleshooting solutions — moving from symptom to explanation to a practical next step.',
      tags: ['Connectivity issues', 'Root-cause analysis', 'Troubleshooting'],
      stack: [],
      links: [],
      note: 'An AI and networking concept. No public build or repository is linked yet.',
      cover: 'netpulse'
    },
    netsage: {
      title: 'NetSage AI',
      kicker: 'Networking · Monitoring',
      description: 'An intelligent network monitoring and diagnostics project involving packet analysis, rule-based detection and a dashboard for reading the health of a network.',
      tags: ['Packet analysis', 'Rule-based detection', 'Dashboard'],
      stack: [],
      links: [],
      note: 'A monitoring project in development. No public build or repository is linked yet.',
      cover: 'netsage'
    },
    hypoguard: {
      title: 'HypoGuard AI',
      kicker: 'AI · Health-tech · Concept',
      description: 'An AI-assisted hypoglycemia prediction and carbohydrate-counting concept designed around Indian T1D diets, where local food and meal patterns matter.',
      tags: ['Hypoglycemia prediction', 'Carb counting', 'Indian T1D diets'],
      stack: [],
      links: [],
      note: 'A health-tech concept exploring hypoglycemia prediction and carb counting. No public build or repository is linked yet.',
      cover: 'hypoguard'
    }
  };

  window.AYUSH = window.AYUSH || {};
  window.AYUSH.config = {
    githubUser: 'SymbioteX01',
    email: 'ayushnavale210@gmail.com',
    location: 'Pune, Maharashtra, India',
    timeZone: 'Asia/Kolkata',
    repoLimit: 6,
    githubCacheKey: 'ayushverse:github:v1',
    soundKey: 'ayushverse:sound'
  };
  window.AYUSH.projects = projects;
})();
