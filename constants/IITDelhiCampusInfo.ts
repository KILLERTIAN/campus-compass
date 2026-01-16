/**
 * Comprehensive IIT Delhi Campus Information
 * This file contains detailed information about IIT Delhi campus for the AI assistant
 */

export const IIT_DELHI_CAMPUS_INFO = {
  // Basic Campus Information
  name: "Indian Institute of Technology Delhi",
  established: 1961,
  location: "Hauz Khas, New Delhi, India",
  area: "325 acres",
  coordinates: { latitude: 28.5449, longitude: 77.1928 },
  
  // Academic Departments
  departments: {
    engineering: [
      {
        name: "Computer Science and Engineering",
        shortName: "CSE",
        building: "Computer Science Building",
        coordinates: { latitude: 28.5453, longitude: 77.1940 },
        floors: 5,
        facilities: ["Computer Labs", "Research Labs", "Seminar Halls", "Faculty Offices"],
        programs: ["B.Tech", "M.Tech", "PhD"],
        specializations: ["AI/ML", "Systems", "Theory", "Networks", "HCI"]
      },
      {
        name: "Electrical Engineering",
        shortName: "EE",
        building: "Electrical Engineering Building",
        coordinates: { latitude: 28.5450, longitude: 77.1942 },
        floors: 4,
        facilities: ["Power Lab", "Electronics Lab", "Control Systems Lab", "Communication Lab"],
        programs: ["B.Tech", "M.Tech", "PhD"],
        specializations: ["Power Systems", "Electronics", "Communication", "Control Systems"]
      },
      {
        name: "Mechanical Engineering",
        shortName: "MECH",
        building: "Mechanical Engineering Building",
        coordinates: { latitude: 28.5455, longitude: 77.1935 },
        floors: 4,
        facilities: ["Manufacturing Lab", "Thermal Lab", "Fluid Mechanics Lab", "CAD Lab"],
        programs: ["B.Tech", "M.Tech", "PhD"],
        specializations: ["Thermal", "Manufacturing", "Design", "Robotics"]
      },
      {
        name: "Civil Engineering",
        shortName: "CE",
        building: "Civil Engineering Building",
        coordinates: { latitude: 28.5446, longitude: 77.1935 },
        floors: 3,
        facilities: ["Structural Lab", "Geotechnical Lab", "Environmental Lab", "Survey Lab"],
        programs: ["B.Tech", "M.Tech", "PhD"],
        specializations: ["Structural", "Environmental", "Transportation", "Geotechnical"]
      },
      {
        name: "Chemical Engineering",
        shortName: "ChE",
        building: "Chemical Engineering Building",
        coordinates: { latitude: 28.5448, longitude: 77.1937 },
        floors: 3,
        facilities: ["Process Lab", "Unit Operations Lab", "Reaction Engineering Lab"],
        programs: ["B.Tech", "M.Tech", "PhD"],
        specializations: ["Process Design", "Biochemical", "Materials", "Environmental"]
      }
    ],
    sciences: [
      {
        name: "Physics",
        building: "Physics Building",
        coordinates: { latitude: 28.5451, longitude: 77.1933 },
        facilities: ["Optics Lab", "Quantum Lab", "Condensed Matter Lab"],
        programs: ["M.Sc", "PhD"]
      },
      {
        name: "Chemistry",
        building: "Chemistry Building",
        coordinates: { latitude: 28.5447, longitude: 77.1931 },
        facilities: ["Organic Lab", "Inorganic Lab", "Physical Chemistry Lab"],
        programs: ["M.Sc", "PhD"]
      },
      {
        name: "Mathematics",
        building: "Mathematics Building",
        coordinates: { latitude: 28.5444, longitude: 77.1930 },
        facilities: ["Computer Lab", "Seminar Rooms"],
        programs: ["M.Sc", "PhD"]
      }
    ],
    humanities: [
      {
        name: "Humanities and Social Sciences",
        shortName: "HSS",
        building: "Humanities Building",
        coordinates: { latitude: 28.5445, longitude: 77.1928 },
        facilities: ["Language Lab", "Psychology Lab", "Economics Lab"],
        programs: ["MA", "PhD"]
      }
    ]
  },

  // Academic Buildings
  academicBuildings: [
    {
      name: "Lecture Hall Complex",
      shortName: "LHC",
      coordinates: { latitude: 28.5452, longitude: 77.1930 },
      facilities: ["Large Lecture Halls", "Seminar Rooms", "Audio-Visual Equipment"],
      capacity: "500+ students",
      floors: 3,
      rooms: ["LH101", "LH102", "LH201", "LH301", "Seminar Hall 1", "Seminar Hall 2"]
    },
    {
      name: "Bharti Building",
      coordinates: { latitude: 28.5441, longitude: 77.1932 },
      facilities: ["Classrooms", "Faculty Offices", "Conference Rooms"],
      floors: 6,
      departments: ["Management Studies", "Design"]
    }
  ],

  // Administrative Buildings
  administrativeBuildings: [
    {
      name: "Admin Block",
      coordinates: { latitude: 28.5449, longitude: 77.1928 },
      facilities: ["Director's Office", "Registrar Office", "Academic Office", "Accounts Office"],
      floors: 5,
      services: ["Admissions", "Examinations", "Student Records", "Finance"]
    }
  ],

  // Library and Learning Resources
  libraries: [
    {
      name: "Central Library",
      coordinates: { latitude: 28.5445, longitude: 77.1925 },
      floors: 4,
      facilities: ["Reading Halls", "Digital Library", "Rare Books Section", "Periodicals"],
      capacity: "1000+ seats",
      timings: "24/7 for students",
      collections: "500,000+ books, 10,000+ journals",
      services: ["Book Issue/Return", "Digital Resources", "Inter-Library Loan", "Research Support"]
    }
  ],

  // Hostels and Accommodation
  hostels: [
    {
      name: "Nilgiri Hostel",
      type: "Boys Hostel",
      coordinates: { latitude: 28.5458, longitude: 77.1938 },
      capacity: "400 students",
      floors: 4,
      facilities: ["Single/Double Rooms", "Common Room", "Reading Room", "Mess"]
    },
    {
      name: "Dogra Hall",
      type: "Boys Hostel",
      coordinates: { latitude: 28.5445, longitude: 77.1915 },
      capacity: "350 students",
      floors: 4,
      facilities: ["Single/Double Rooms", "Common Room", "Reading Room", "Mess"]
    },
    {
      name: "Kailash Hostel",
      type: "Boys Hostel",
      coordinates: { latitude: 28.5460, longitude: 77.1920 },
      capacity: "300 students",
      floors: 3
    },
    {
      name: "Girnar Hostel",
      type: "Girls Hostel",
      coordinates: { latitude: 28.5440, longitude: 77.1935 },
      capacity: "250 students",
      floors: 4,
      facilities: ["Single/Double Rooms", "Common Room", "Reading Room", "Mess", "Security"]
    }
  ],

  // Dining and Food Services
  diningFacilities: [
    {
      name: "Main Mess",
      coordinates: { latitude: 28.5456, longitude: 77.1940 },
      type: "Hostel Mess",
      timings: "Breakfast: 7:30-9:30, Lunch: 12:00-14:00, Dinner: 19:30-21:30",
      cuisine: ["North Indian", "South Indian", "Continental"],
      capacity: "800+ students"
    },
    {
      name: "Food Court",
      coordinates: { latitude: 28.5447, longitude: 77.1925 },
      type: "Multi-cuisine",
      outlets: ["Subway", "Dominos", "Cafe Coffee Day", "Local Vendors"],
      timings: "8:00-22:00"
    }
  ],

  // Sports and Recreation
  sportsComplex: {
    name: "Sports Complex",
    coordinates: { latitude: 28.5460, longitude: 77.1925 },
    facilities: [
      "Gymnasium",
      "Swimming Pool",
      "Basketball Courts",
      "Tennis Courts",
      "Badminton Courts",
      "Football Ground",
      "Cricket Ground",
      "Athletics Track"
    ],
    timings: "6:00-22:00",
    services: ["Equipment Rental", "Coaching", "Tournaments"]
  },

  // Student Services
  studentServices: [
    {
      name: "Student Activity Center",
      shortName: "SAC",
      coordinates: { latitude: 28.5447, longitude: 77.1922 },
      facilities: ["Auditorium", "Meeting Rooms", "Student Club Offices"],
      services: ["Cultural Events", "Club Activities", "Student Government"]
    },
    {
      name: "Medical Center",
      coordinates: { latitude: 28.5443, longitude: 77.1927 },
      facilities: ["OPD", "Emergency Care", "Pharmacy", "Ambulance"],
      timings: "24/7 Emergency, OPD: 9:00-17:00",
      services: ["General Medicine", "Specialist Consultation", "Health Checkups"]
    },
    {
      name: "Guest House",
      coordinates: { latitude: 28.5442, longitude: 77.1924 },
      facilities: ["AC Rooms", "Non-AC Rooms", "Dining Hall", "Conference Room"],
      services: ["Visitor Accommodation", "Conference Facilities"]
    }
  ],

  // Transportation and Parking
  transportation: {
    mainGate: {
      coordinates: { latitude: 28.5440, longitude: 77.1920 },
      facilities: ["Security Check", "Visitor Registration", "Parking"],
      publicTransport: ["Metro: Green Park (2km)", "Bus Stop: IIT Gate", "Auto/Taxi Stand"]
    },
    parking: [
      {
        location: "Main Gate Parking",
        coordinates: { latitude: 28.5441, longitude: 77.1921 },
        type: "Visitor Parking",
        capacity: "200+ vehicles"
      },
      {
        location: "Academic Area Parking",
        coordinates: { latitude: 28.5448, longitude: 77.1930 },
        type: "Faculty/Staff Parking",
        capacity: "150+ vehicles"
      }
    ]
  },

  // Important Locations and Landmarks
  landmarks: [
    {
      name: "Convocation Hall",
      coordinates: { latitude: 28.5447, longitude: 77.1928 },
      capacity: "1000+ seats",
      usage: ["Convocation Ceremonies", "Major Events", "Guest Lectures"]
    },
    {
      name: "Central Lawn",
      coordinates: { latitude: 28.5448, longitude: 77.1930 },
      description: "Main open area for outdoor events and gatherings"
    }
  ],

  // Emergency Services
  emergencyServices: {
    security: {
      mainOffice: { latitude: 28.5440, longitude: 77.1920 },
      phone: "011-2659-1999",
      services: ["24/7 Security", "Emergency Response", "Lost & Found"]
    },
    medical: {
      location: { latitude: 28.5443, longitude: 77.1927 },
      phone: "011-2659-1000",
      services: ["Emergency Care", "Ambulance", "First Aid"]
    }
  },

  // Academic Calendar and Timings
  academicInfo: {
    semesters: ["Autumn (July-November)", "Spring (January-May)"],
    examPeriods: ["Mid-Semester", "End-Semester"],
    holidays: ["Diwali Break", "Winter Break", "Summer Break"],
    classTimings: "8:00-17:00 (Monday-Friday)",
    libraryTimings: "24/7 for students",
    officeTimings: "9:00-17:00 (Monday-Friday)"
  },

  // WiFi and IT Services
  itServices: {
    wifi: {
      networks: ["IITDelhi-Student", "IITDelhi-Faculty", "IITDelhi-Guest"],
      coverage: "Campus-wide",
      support: "Computer Center"
    },
    computerCenter: {
      location: { latitude: 28.5450, longitude: 77.1935 },
      services: ["Email Support", "Network Issues", "Software Installation", "Hardware Support"]
    }
  }
};

// Navigation helpers for common queries
export const COMMON_DESTINATIONS = {
  "library": IIT_DELHI_CAMPUS_INFO.libraries[0],
  "central library": IIT_DELHI_CAMPUS_INFO.libraries[0],
  "admin": IIT_DELHI_CAMPUS_INFO.administrativeBuildings[0],
  "admin block": IIT_DELHI_CAMPUS_INFO.administrativeBuildings[0],
  "lhc": IIT_DELHI_CAMPUS_INFO.academicBuildings[0],
  "lecture hall": IIT_DELHI_CAMPUS_INFO.academicBuildings[0],
  "mess": IIT_DELHI_CAMPUS_INFO.diningFacilities[0],
  "food court": IIT_DELHI_CAMPUS_INFO.diningFacilities[1],
  "sports": IIT_DELHI_CAMPUS_INFO.sportsComplex,
  "gym": IIT_DELHI_CAMPUS_INFO.sportsComplex,
  "sac": IIT_DELHI_CAMPUS_INFO.studentServices[0],
  "medical": IIT_DELHI_CAMPUS_INFO.studentServices[1],
  "hospital": IIT_DELHI_CAMPUS_INFO.studentServices[1],
  "guest house": IIT_DELHI_CAMPUS_INFO.studentServices[2]
};

export const DEPARTMENT_SHORTCUTS = {
  "cse": "Computer Science and Engineering",
  "cs": "Computer Science and Engineering",
  "computer science": "Computer Science and Engineering",
  "ee": "Electrical Engineering",
  "electrical": "Electrical Engineering",
  "mech": "Mechanical Engineering",
  "mechanical": "Mechanical Engineering",
  "civil": "Civil Engineering",
  "ce": "Civil Engineering",
  "chemical": "Chemical Engineering",
  "che": "Chemical Engineering",
  "physics": "Physics",
  "chemistry": "Chemistry",
  "math": "Mathematics",
  "mathematics": "Mathematics",
  "hss": "Humanities and Social Sciences"
};