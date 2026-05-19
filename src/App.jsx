import { useState, useEffect, useRef, useCallback } from "react";

const DEFAULT_SHEET_ID = "1k3mGKYIafpPnkaP2UwdHEfqDxcmU4fTHz7LMVoJut9M";
const DEFAULT_GID = "407038685";
const MY_TEAM = "St. Louis Park Jayhawks";
const MY_FARM = new Set(["Josue De Paula","Zyhir Hope","Jeferson Quero","Tommy Troy","Jackson Ferris","Cam Collier"]);

const MY_ROSTER = new Set([
  "Dalton Rushing","Dylan Crews","Geraldo Perdomo","Grant Holmes",
  "Heliot Ramos","Hunter Greene","Ivan Herrera","Iván Herrera","Jackson Ferris",
  "Jackson Merrill","Jeferson Quero","Jesus Luzardo","Jesús Luzardo","Josue De Paula",
  "Luis Garcia","Luis García Jr.","Michael Harris","Michael Harris II","Oneil Cruz","Roki Sasaki","Zyhir Hope",
]);

const MY_KEEPER_SALARIES = {
  "Ivan Herrera": 0.8, "Iván Herrera": 0.8,
  "Alec Bohm": 2.5,
  "Luis Garcia": 0.8, "Luis García Jr.": 0.8,
  "Geraldo Perdomo": 0.1,
  "Dylan Crews": 1.0,
  "Michael Harris": 0.8, "Michael Harris II": 0.8,
  "Heliot Ramos": 0.8,
  "Jackson Merrill": 1.0,
  "Oneil Cruz": 0.3,
  "Hunter Greene": 1.0,
  "Jesus Luzardo": 1.3, "Jesús Luzardo": 1.3,
  "Grant Holmes": 0.9,
  "Roki Sasaki": 1.0,
  "Dalton Rushing": 0.3,
  "Jackson Ferris": 0.3,
  "Jeferson Quero": 0.8,
  "Zyhir Hope": 0.8,
  "Josue De Paula": 0.5,
  "Tommy Troy": 0.3,
  "Cam Collier": 0.8,
};

const OTHER_TEAM_PLAYERS = new Set([
  "Abner Uribe",
  "Agustin Ramirez",
  "Aidan Miller",
  "Andrew Abbott",
  "Andrew Painter",
  "Andrew Vaughn",
  "Andy Pages",
  "Austin Riley",
  "Brady Singer",
  "Brandon Sproat",
  "Brandon Woodruff",
  "Brenton Doyle",
  "Brice Turang",
  "Bryce Eldridge",
  "Bubba Chandler",
  "C.J. Abrams",
  "Cade Cavalli",
  "Cade Horton",
  "Cam Caminiti",
  "Carson Benge",
  "Carson Whisenhunt",
  "Chase Dollander",
  "Chris Sale",
  "Christian Scott",
  "Christian Yelich",
  "Cole Carrigg",
  "Corbin Carroll",
  "Cristopher Sanchez",
  "Daniel Palencia",
  "Dansby Swanson",
  "Drake Baldwin",
  "Druw Jones",
  "Eduardo Quintero",
  "Edward Cabrera",
  "Edwin Diaz",
  "Elly De La Cruz",
  "Emilio Pagan",
  "Emmet Sheehan",
  "Eugenio Suarez",
  "Eury Perez",
  "Fernando Tatis Jr.",
  "Francisco Alvarez",
  "Francisco Lindor",
  "Freddie Freeman",
  "Freddy Peralta",
  "Gabriel Moreno",
  "Hunter Goodman",
  "Hurston Waldrep",
  "Ian Happ",
  "JJ Wetherholt",
  "Jackson Chourio",
  "Jacob Misiorowski",
  "James Wood",
  "Jared Jones",
  "Jarlin Susana",
  "Jesus Made",
  "Jett Williams",
  "Jonah Tong",
  "Jordan Lawlar",
  "Josuar De Jesus Gonzalez",
  "Juan Soto",
  "Justin Crawford",
  "Justin Steele",
  "Ketel Marte",
  "Kevin Alcantara",
  "Kevin Parada",
  "Kodai Senga",
  "Konnor Griffin",
  "Kyle Schwarber",
  "Kyle Stowers",
  "Kyle Tucker",
  "Logan Henderson",
  "Logan Webb",
  "Manny Machado",
  "Marcell Ozuna",
  "Matt Chapman",
  "Matt Olson",
  "Matt Shaw",
  "Matthew Boyd",
  "Max Muncy",
  "Michael Busch",
  "Mickey Moniak",
  "Moises Ballesteros",
  "Nick Pivetta",
  "Nico Hoerner",
  "Nolan McLean",
  "Owen Caissie",
  "Paul Skenes",
  "Pete Crow-Armstrong",
  "Quinn Mathews",
  "Rece Hinds",
  "Reynaldo Lopez",
  "Rhett Lowder",
  "River Ryan",
  "Robbie Ray",
  "Robby Snelling",
  "Robert Gasser",
  "Ronald Acuna Jr.",
  "Ryan Clifford",
  "Ryan Waldschmidt",
  "Sal Frelick",
  "Sean Manaea",
  "Seiya Suzuki",
  "Shota Imanaga",
  "Spencer Strider",
  "Teoscar Hernandez",
  "Thomas White",
  "Travis Sykora",
  "Trea Turner",
  "Trevor Megill",
  "Tyler Black",
  "Will Smith",
  "William Contreras",
  "Willy Adames",
  "Yoshinobu Yamamoto",
  "Zac Veen",
]);

const BP_NL_DYNASTY = [
  {rank:2,name:"Juan Soto",team:"NYM",pos:"OF",age:27.42},
  {rank:3,name:"Shohei Ohtani",team:"LAD",pos:"DH",secPos:"RHP",age:31.72},
  {rank:5,name:"Elly De La Cruz",team:"CIN",pos:"SS",age:24.21},
  {rank:6,name:"Corbin Carroll",team:"ARI",pos:"OF",age:25.59},
  {rank:10,name:"Ronald Acuña Jr.",team:"ATL",pos:"OF",age:28.27},
  {rank:11,name:"Fernando Tatis Jr.",team:"SD",pos:"OF",age:27.23},
  {rank:12,name:"Paul Skenes",team:"PIT",pos:"RHP",age:23.82},
  {rank:17,name:"Jackson Chourio",team:"MIL",pos:"OF",age:22.04},
  {rank:20,name:"James Wood",team:"WAS",pos:"OF",age:23.52},
  {rank:21,name:"Konnor Griffin",team:"PIT",pos:"SS",secPos:"OF",age:19.92,eta:"2026",bpProspect:1,isProspect:true},
  {rank:22,name:"Pete Crow-Armstrong",team:"CHC",pos:"OF",age:24},
  {rank:29,name:"Hunter Greene",team:"CIN",pos:"RHP",age:26.64},
  {rank:30,name:"Yoshinobu Yamamoto",team:"LAD",pos:"RHP",age:27.61},
  {rank:31,name:"Francisco Lindor",team:"NYM",pos:"SS",age:32.36},
  {rank:33,name:"C.J. Abrams",team:"WAS",pos:"SS",age:25.48},
  {rank:35,name:"Cristopher Sánchez",team:"PHI",pos:"LHP",age:29.29},
  {rank:36,name:"Trea Turner",team:"PHI",pos:"SS",age:32.74},
  {rank:37,name:"Jackson Merrill",team:"SD",pos:"OF",age:22.93},
  {rank:38,name:"Ketel Marte",team:"ARI",pos:"2B",age:32.45},
  {rank:40,name:"Logan Webb",team:"SF",pos:"RHP",age:29.35},
  {rank:42,name:"Rafael Devers",team:"SF",pos:"1B",secPos:"3B*",age:29.42},
  {rank:45,name:"Oneil Cruz",team:"PIT",pos:"OF",age:27.48},
  {rank:46,name:"Brice Turang",team:"MIL",pos:"2B",secPos:"SS*",age:26.34},
  {rank:48,name:"Bryce Harper",team:"PHI",pos:"1B",age:33.44},
  {rank:49,name:"Austin Riley",team:"ATL",pos:"3B",age:28.98},
  {rank:50,name:"Spencer Schwellenbach",team:"ATL",pos:"RHP",age:25.82},
  {rank:51,name:"Eury Pérez",team:"MIA",pos:"RHP",age:22.94},
  {rank:53,name:"Freddy Peralta",team:"MIL",pos:"RHP",age:29.81},
  {rank:54,name:"Michael Harris II",team:"ATL",pos:"OF",age:25.05},
  {rank:57,name:"Geraldo Perdomo",team:"ARI",pos:"SS",age:26.43},
  {rank:60,name:"Jacob Misiorowski",team:"MIL",pos:"RHP",age:23.98},
  {rank:62,name:"Manny Machado",team:"SD",pos:"3B",age:33.72},
  {rank:63,name:"Matt Olson",team:"ATL",pos:"1B",age:31.99},
  {rank:64,name:"Mookie Betts",team:"LAD",pos:"SS",secPos:"OF*",age:33.47},
  {rank:67,name:"Jesús Made",team:"MIL",pos:"SS",secPos:"3B, 2B",age:18.88,eta:"2027",bpProspect:3,isProspect:true},
  {rank:68,name:"Chris Sale",team:"ATL",pos:"LHP",age:36.99},
  {rank:70,name:"Blake Snell",team:"LAD",pos:"LHP",age:33.31},
  {rank:74,name:"Spencer Strider",team:"ATL",pos:"RHP",age:27.41},
  {rank:75,name:"Andy Pages",team:"LAD",pos:"OF",age:25.3},
  {rank:78,name:"Nick Lodolo",team:"CIN",pos:"LHP",age:28.14},
  {rank:79,name:"Zack Wheeler",team:"PHI",pos:"RHP",age:35.82},
  {rank:81,name:"William Contreras",team:"MIL",pos:"C",secPos:"1B*, OF*",age:28.25},
  {rank:83,name:"Nolan McLean",team:"NYM",pos:"RHP",age:24.67,bpProspect:4,isProspect:true},
  {rank:84,name:"Michael Busch",team:"CHC",pos:"1B",age:28.14},
  {rank:92,name:"Seiya Suzuki",team:"CHC",pos:"OF",age:31.6},
  {rank:94,name:"JJ Wetherholt",team:"STL",pos:"SS",secPos:"2B",age:23.54,eta:"2026",bpProspect:6,isProspect:true},
  {rank:95,name:"Freddie Freeman",team:"LAD",pos:"1B",age:36.54},
  {rank:98,name:"Jhoan Duran",team:"PHI",pos:"RHP",age:27.6},
  {rank:100,name:"Nico Hoerner",team:"CHC",pos:"2B",secPos:"SS*",age:28.87},
  {rank:101,name:"Chase Burns",team:"CIN",pos:"RHP",age:23.19,bpProspect:7,isProspect:true},
  {rank:102,name:"Jesús Luzardo",team:"PHI",pos:"LHP",age:28.49},
  {rank:103,name:"Hunter Goodman",team:"COL",pos:"C",age:26.46},
  {rank:106,name:"Emmet Sheehan",team:"LAD",pos:"RHP",age:26.36},
  {rank:108,name:"Ezequiel Tovar",team:"COL",pos:"SS",age:24.65},
  {rank:112,name:"Bubba Chandler",team:"PIT",pos:"RHP",age:23.53,bpProspect:10,isProspect:true},
  {rank:113,name:"Agustín Ramírez",team:"MIA",pos:"C",age:24.54},
  {rank:117,name:"Noelvi Marte",team:"CIN",pos:"OF",secPos:"3B",age:24.44},
  {rank:119,name:"Drake Baldwin",team:"ATL",pos:"C",age:24.99},
  {rank:120,name:"Edward Cabrera",team:"MIA",pos:"RHP",age:27.95},
  {rank:121,name:"Will Smith",team:"LAD",pos:"C",age:30.99},
  {rank:122,name:"Luis Peña",team:"MIL",pos:"SS",secPos:"3B, 2B",age:19.37,eta:"2028",bpProspect:11,isProspect:true},
  {rank:123,name:"Willy Adames",team:"SF",pos:"SS",age:30.56},
  {rank:124,name:"Kyle Stowers",team:"MIA",pos:"OF",age:28.23},
  {rank:129,name:"Nick Pivetta",team:"SD",pos:"RHP",age:33.11},
  {rank:131,name:"Bryce Eldridge",team:"SF",pos:"1B",age:21.43,bpProspect:14,isProspect:true},
  {rank:135,name:"Aidan Miller",team:"PHI",pos:"SS",age:21.79,eta:"2026",bpProspect:16,isProspect:true},
  {rank:136,name:"Mason Miller",team:"SD",pos:"RHP",age:26.98},
  {rank:140,name:"Sal Stewart",team:"CIN",pos:"3B",secPos:"1B, 2B",age:22.3,bpProspect:17,isProspect:true},
  {rank:141,name:"Edward Florentino",team:"PIT",pos:"OF",secPos:"1B",age:19.37,eta:"2028",bpProspect:18,isProspect:true},
  {rank:143,name:"Josue De Paula",team:"LAD",pos:"OF",age:20.84,eta:"2027",bpProspect:19,isProspect:true},
  {rank:145,name:"Christian Yelich",team:"MIL",pos:"DH",secPos:"OF^",age:34.31},
  {rank:147,name:"Eduardo Quintero",team:"LAD",pos:"OF",age:20.53,eta:"2027",bpProspect:20,isProspect:true},
  {rank:150,name:"Tyler Glasnow",team:"LAD",pos:"RHP",age:32.59},
  {rank:152,name:"Zyhir Hope",team:"LAD",pos:"OF",age:21.18,eta:"2027",bpProspect:21,isProspect:true},
  {rank:156,name:"Andrew Painter",team:"PHI",pos:"RHP",age:22.96,eta:"2026",bpProspect:23,isProspect:true},
  {rank:157,name:"Jett Williams",team:"NYM",pos:"SS",secPos:"2B, OF",age:22.39,eta:"2026",bpProspect:24,isProspect:true},
  {rank:160,name:"Luis García Jr.",team:"WAS",pos:"2B",secPos:"1B*",age:25.86},
  {rank:161,name:"Dylan Crews",team:"WAS",pos:"OF",age:24.08},
  {rank:162,name:"Carson Benge",team:"NYM",pos:"OF",age:23.18,eta:"2026",bpProspect:25,isProspect:true},
  {rank:164,name:"Roki Sasaki",team:"LAD",pos:"RHP",age:24.39,bpProspect:26,isProspect:true},
  {rank:166,name:"Cade Horton",team:"CHC",pos:"RHP",age:24.6},
  {rank:167,name:"Sandy Alcantara",team:"MIA",pos:"RHP",age:30.55},
  {rank:168,name:"Jakob Marsee",team:"MIA",pos:"OF",age:24.74},
  {rank:169,name:"Jordan Lawlar",team:"ARI",pos:"2B",secPos:"SS, 3B",age:23.69,bpProspect:27,isProspect:true},
  {rank:174,name:"Iván Herrera",team:"STL",pos:"DH",secPos:"C^, OF*",age:25.82},
  {rank:178,name:"Matt Shaw",team:"CHC",pos:"3B",secPos:"2B*",age:24.39},
  {rank:180,name:"Thomas White",team:"MIA",pos:"LHP",age:21.49,eta:"2026",bpProspect:31,isProspect:true},
  {rank:183,name:"Brandon Woodruff",team:"MIL",pos:"RHP",age:33.13},
  {rank:185,name:"Ryan Waldschmidt",team:"ARI",pos:"OF",age:23.47,eta:"2026",bpProspect:32,isProspect:true},
  {rank:186,name:"Jonah Tong",team:"NYM",pos:"RHP",age:22.77,bpProspect:33,isProspect:true},
  {rank:190,name:"Owen Caissie",team:"CHC",pos:"OF",age:23.71,bpProspect:35,isProspect:true},
  {rank:192,name:"Josuar Gonzalez",team:"SF",pos:"SS",age:18.44,eta:"2029",bpProspect:36,isProspect:true},
  {rank:193,name:"Sal Frelick",team:"MIL",pos:"OF",secPos:"1B*, 3B*",age:25.93},
  {rank:198,name:"Ryne Nelson",team:"ARI",pos:"RHP",age:28.15},
  {rank:200,name:"Daylen Lile",team:"WAS",pos:"OF",age:23.32},
  {rank:202,name:"Alec Burleson",team:"STL",pos:"OF",secPos:"1B",age:27.33},
  {rank:204,name:"Xavier Edwards",team:"MIA",pos:"2B",secPos:"SS",age:26.63},
  {rank:207,name:"Bryson Stott",team:"PHI",pos:"2B",secPos:"SS^",age:28.47},
  {rank:210,name:"Corbin Burnes",team:"ARI",pos:"RHP",age:31.43},
  {rank:211,name:"Eli Willits",team:"WAS",pos:"SS",age:18.29,eta:"2029",bpProspect:44,isProspect:true},
  {rank:215,name:"Francisco Alvarez",team:"NYM",pos:"C",age:24.35},
  {rank:218,name:"Rainiel Rodriguez",team:"STL",pos:"C",age:19.23,eta:"2028",bpProspect:46,isProspect:true},
  {rank:219,name:"Robbie Ray",team:"SF",pos:"LHP",age:34.48},
  {rank:220,name:"Teoscar Hernández",team:"LAD",pos:"OF",age:33.44},
  {rank:224,name:"Dansby Swanson",team:"CHC",pos:"SS",age:32.12},
  {rank:225,name:"Ozzie Albies",team:"ATL",pos:"2B",age:29.22},
  {rank:228,name:"Mike Sirota",team:"LAD",pos:"OF",age:22.78,eta:"2026",bpProspect:49,isProspect:true},
  {rank:230,name:"Matt McLain",team:"CIN",pos:"2B",secPos:"SS*",age:26.64},
  {rank:232,name:"Joshua Baez",team:"STL",pos:"OF",age:22.74,eta:"2026",bpProspect:52,isProspect:true},
  {rank:234,name:"Ethan Holliday",team:"COL",pos:"SS",age:19.09,eta:"2029",bpProspect:53,isProspect:true},
  {rank:236,name:"Brenton Doyle",team:"COL",pos:"OF",age:27.86},
  {rank:237,name:"Moisés Ballesteros",team:"CHC",pos:"C",secPos:"1B",age:22.38,bpProspect:55,isProspect:true},
  {rank:239,name:"Andrew Abbott",team:"CIN",pos:"LHP",age:26.82},
  {rank:240,name:"Ryan Clifford",team:"NYM",pos:"1B",secPos:"OF",age:22.68,eta:"2026",bpProspect:56,isProspect:true},
  {rank:242,name:"Jordan Beck",team:"COL",pos:"OF",age:24.93},
  {rank:246,name:"Shota Imanaga",team:"CHC",pos:"LHP",age:32.57},
  {rank:250,name:"Masyn Winn",team:"STL",pos:"SS",age:24.01},
  {rank:252,name:"Matt Chapman",team:"SF",pos:"3B",age:32.91},
  {rank:253,name:"Heliot Ramos",team:"SF",pos:"OF",age:26.55},
  {rank:260,name:"Mark Vientos",team:"NYM",pos:"3B",secPos:"1B*",age:26.29},
  {rank:261,name:"Bryan Reynolds",team:"PIT",pos:"OF",age:31.16},
  {rank:262,name:"Jared Jones",team:"PIT",pos:"RHP",age:24.64},
  {rank:268,name:"Charlie Condon",team:"COL",pos:"1B",secPos:"OF, 3B",age:22.95,eta:"2027",bpProspect:65,isProspect:true},
  {rank:271,name:"Aiva Arquette",team:"MIA",pos:"SS",age:22.44,eta:"2027",bpProspect:67,isProspect:true},
  {rank:272,name:"Trevor Megill",team:"MIL",pos:"RHP",age:31.69},
  {rank:273,name:"Tyson Lewis",team:"CIN",pos:"SS",age:20.21,eta:"2028",bpProspect:68,isProspect:true},
  {rank:274,name:"Brendan Donovan",team:"STL",pos:"2B",secPos:"OF^, SS*",age:29.19},
  {rank:275,name:"Liam Doyle",team:"STL",pos:"LHP",age:21.81,eta:"2026",bpProspect:69,isProspect:true},
  {rank:277,name:"Ian Happ",team:"CHC",pos:"OF",age:31.62},
  {rank:278,name:"Aaron Nola",team:"PHI",pos:"RHP",age:32.81},
  {rank:282,name:"Braxton Ashcraft",team:"PIT",pos:"RHP",age:26.47},
  {rank:283,name:"Hurston Waldrep",team:"ATL",pos:"RHP",age:24.07},
  {rank:290,name:"Daniel Palencia",team:"CHC",pos:"RHP",age:25.53},
  {rank:293,name:"Matthew Boyd",team:"CHC",pos:"LHP",age:35.15},
  {rank:294,name:"Mickey Moniak",team:"COL",pos:"OF",age:27.87},
  {rank:296,name:"Kodai Senga",team:"NYM",pos:"RHP",age:33.15},
  {rank:300,name:"Justin Crawford",team:"PHI",pos:"OF",age:22.2,eta:"2026",bpProspect:77,isProspect:true},
  {rank:303,name:"Spencer Steer",team:"CIN",pos:"1B",secPos:"OF^",age:28.3},
  {rank:304,name:"A.J. Ewing",team:"NYM",pos:"OF",secPos:"2B",age:21.63,eta:"2027",bpProspect:78,isProspect:true},
  {rank:305,name:"Gage Wood",team:"PHI",pos:"RHP",age:22.28,eta:"2026",bpProspect:79,isProspect:true},
  {rank:306,name:"Clay Holmes",team:"NYM",pos:"RHP",age:32.38},
  {rank:307,name:"Brett Baty",team:"NYM",pos:"3B",secPos:"2B",age:26.37},
  {rank:308,name:"Cooper Pratt",team:"MIL",pos:"SS",age:21.6,eta:"2026",bpProspect:80,isProspect:true},
  {rank:310,name:"Alex Freeland",team:"LAD",pos:"3B",secPos:"2B",age:24.59,bpProspect:81,isProspect:true},
  {rank:311,name:"Slade Caldwell",team:"ARI",pos:"OF",age:19.77,eta:"2028",bpProspect:82,isProspect:true},
  {rank:312,name:"Alec Bohm",team:"PHI",pos:"3B",secPos:"1B^",age:29.64},
  {rank:313,name:"Jacob Reimer",team:"NYM",pos:"3B",secPos:"1B",age:22.09,eta:"2026",bpProspect:83,isProspect:true},
  {rank:314,name:"Xander Bogaerts",team:"SD",pos:"SS",age:33.48},
  {rank:317,name:"Robby Snelling",team:"MIA",pos:"LHP",age:22.27,eta:"2026",bpProspect:84,isProspect:true},
  {rank:319,name:"Brady House",team:"WAS",pos:"3B",age:22.81},
  {rank:320,name:"Jung Hoo Lee",team:"SF",pos:"OF",age:27.6},
  {rank:321,name:"Seth Hernandez",team:"PIT",pos:"RHP",age:19.74,eta:"2028",bpProspect:86,isProspect:true},
  {rank:324,name:"Gabriel Moreno",team:"ARI",pos:"C",age:26.11},
  {rank:325,name:"Tommy Troy",team:"ARI",pos:"2B",secPos:"OF",age:24.19,eta:"2026",bpProspect:87,isProspect:true},
  {rank:328,name:"Brandon Sproat",team:"NYM",pos:"RHP",age:25.52,bpProspect:88,isProspect:true},
  {rank:333,name:"Quinn Priester",team:"MIL",pos:"RHP",age:25.53},
  {rank:335,name:"Brandon Pfaadt",team:"ARI",pos:"RHP",age:27.44},
  {rank:339,name:"Alfredo Duno",team:"CIN",pos:"C",age:20.22,eta:"2028",bpProspect:92,isProspect:true},
  {rank:340,name:"Jarlin Susana",team:"WAS",pos:"RHP",age:22.01,eta:"2026",bpProspect:93,isProspect:true},
  {rank:342,name:"Abner Uribe",team:"MIL",pos:"RHP",age:25.15},
  {rank:343,name:"Kayson Cunningham",team:"ARI",pos:"SS",age:19.75,eta:"2029",bpProspect:94,isProspect:true},
  {rank:345,name:"Jurickson Profar",team:"ATL",pos:"OF",age:33.1},
  {rank:347,name:"Jaxon Wiggins",team:"CHC",pos:"RHP",age:24.48,eta:"2026",bpProspect:95,isProspect:true},
  {rank:350,name:"Max Meyer",team:"MIA",pos:"RHP",age:27.04},
  {rank:356,name:"TJ Friedl",team:"CIN",pos:"OF",age:30.61},
  {rank:358,name:"Steele Hall",team:"CIN",pos:"SS",age:18.67,eta:"2029",bpProspect:99,isProspect:true},
  {rank:359,name:"Otto Lopez",team:"MIA",pos:"SS",secPos:"2B",age:27.48},
  {rank:360,name:"Logan Henderson",team:"MIL",pos:"RHP",age:24.06,bpProspect:100,isProspect:true},
  {rank:362,name:"Jonathon Long",team:"CHC",pos:"1B",secPos:"3B, OF",age:24.18,eta:"2026",bpProspect:101,isProspect:true},
  {rank:364,name:"Aroon Escobar",team:"PHI",pos:"2B",age:21.23,eta:"2027",bpProspect:102,isProspect:true},
  {rank:365,name:"Kevin Alcántara",team:"CHC",pos:"OF",age:23.7,bpProspect:103,isProspect:true},
  {rank:367,name:"Justin Steele",team:"CHC",pos:"LHP",age:30.71},
  {rank:369,name:"Caleb Durbin",team:"MIL",pos:"3B",secPos:"2B^, SS*",age:26.09},
  {rank:370,name:"Joe Musgrove",team:"SD",pos:"RHP",age:33.31},
  {rank:376,name:"Didier Fuentes",team:"ATL",pos:"RHP",age:20.77,bpProspect:106,isProspect:true},
  {rank:380,name:"Dalton Rushing",team:"LAD",pos:"C",secPos:"1B*",age:25.09},
  {rank:383,name:"Emil Morales",team:"LAD",pos:"SS",secPos:"3B",age:19.51,eta:"2028",bpProspect:109,isProspect:true},
  {rank:388,name:"Cade Cavalli",team:"WAS",pos:"RHP",age:27.61},
  {rank:389,name:"Ramón Laureano",team:"SD",pos:"OF",age:31.69},
  {rank:393,name:"Ethan Conrad",team:"CHC",pos:"OF",age:21.72,eta:"2027",bpProspect:112,isProspect:true},
  {rank:395,name:"Jefferson Rojas",team:"CHC",pos:"SS",secPos:"2B, 3B",age:20.92,eta:"2027",bpProspect:113,isProspect:true},
  {rank:398,name:"Lars Nootbaar",team:"STL",pos:"OF",age:28.55},
  {rank:400,name:"Max Muncy",team:"LAD",pos:"3B",age:35.58},
  {rank:404,name:"Demetrio Crisantes",team:"ARI",pos:"2B",secPos:"3B",age:21.56,eta:"2027",bpProspect:115,isProspect:true},
  {rank:407,name:"Victor Scott II",team:"STL",pos:"OF",age:25.12},
  {rank:409,name:"Christian Scott",team:"NYM",pos:"RHP",age:26.78,bpProspect:117,isProspect:true},
  {rank:410,name:"Landen Roupp",team:"SF",pos:"RHP",age:27.54},
  {rank:412,name:"Andrew Vaughn",team:"MIL",pos:"1B",age:27.98},
  {rank:413,name:"Jordan Walker",team:"STL",pos:"OF",age:23.84},
  {rank:414,name:"Brock Wilken",team:"MIL",pos:"3B",age:23.77,eta:"2026",bpProspect:118,isProspect:true},
  {rank:416,name:"Matthew Liberatore",team:"STL",pos:"LHP",age:26.39},
  {rank:420,name:"Jose A. Ferrer",team:"WAS",pos:"LHP",age:25.45},
  {rank:423,name:"Mitch Keller",team:"PIT",pos:"RHP",age:29.98},
  {rank:430,name:"Connor Norby",team:"MIA",pos:"3B",age:25.8},
  {rank:433,name:"Luke Adams",team:"MIL",pos:"1B",secPos:"3B",age:21.92,eta:"2026",bpProspect:127,isProspect:true},
  {rank:436,name:"Tommy Edman",team:"LAD",pos:"2B",secPos:"OF, 3B^",age:30.88},
  {rank:437,name:"Elian Peña",team:"NYM",pos:"SS",secPos:"2B",age:18.43,eta:"2029",bpProspect:128,isProspect:true},
  {rank:440,name:"Chad Patrick",team:"MIL",pos:"RHP",age:27.61},
  {rank:441,name:"Chase Dollander",team:"COL",pos:"RHP",age:24.41},
  {rank:443,name:"Cam Collier",team:"CIN",pos:"1B",secPos:"3B",age:21.35,eta:"2027",bpProspect:131,isProspect:true},
  {rank:444,name:"Spencer Horwitz",team:"PIT",pos:"1B",secPos:"2B*",age:28.36},
  {rank:446,name:"Ronny Mauricio",team:"NYM",pos:"3B",secPos:"2B*, SS*",age:24.98},
  {rank:449,name:"Ben Brown",team:"CHC",pos:"RHP",age:26.54},
  {rank:451,name:"Esmerlyn Valdez",team:"PIT",pos:"OF",secPos:"1B",age:22.16,eta:"2026",bpProspect:134,isProspect:true},
  {rank:452,name:"David Peterson",team:"NYM",pos:"LHP",age:30.56},
  {rank:453,name:"Ryan Walker",team:"SF",pos:"RHP",age:29.72},
  {rank:455,name:"Kemp Alderman",team:"MIA",pos:"OF",age:23.6,eta:"2026",bpProspect:135,isProspect:true},
  {rank:461,name:"Cole Carrigg",team:"COL",pos:"OF",age:23.88,eta:"2026",bpProspect:137,isProspect:true},
  {rank:465,name:"Nick Castellanos",team:"PHI",pos:"OF",age:34.06},
  {rank:466,name:"Dennis Santana",team:"PIT",pos:"RHP",age:29.34},
  {rank:469,name:"Tanner Scott",team:"LAD",pos:"LHP",age:31.06},
  {rank:471,name:"Andrew Fischer",team:"MIL",pos:"3B",age:21.83,eta:"2028",bpProspect:140,isProspect:true},
  {rank:476,name:"Yairo Padilla",team:"STL",pos:"SS",age:18.74,eta:"2028",bpProspect:141,isProspect:true},
  {rank:481,name:"Reynaldo López",team:"ATL",pos:"RHP",age:32.23},
  {rank:483,name:"Ethan Salas",team:"SD",pos:"C",age:19.82,eta:"2026",bpProspect:144,isProspect:true},
  {rank:485,name:"Tyler Stephenson",team:"CIN",pos:"C",age:29.61},
  {rank:492,name:"Jameson Taillon",team:"CHC",pos:"RHP",age:34.35},
  {rank:498,name:"Rhett Lowder",team:"CIN",pos:"RHP",age:24.05,bpProspect:149,isProspect:true},
  {rank:499,name:"Cam Caminiti",team:"ATL",pos:"LHP",age:19.63,eta:"2028",bpProspect:150,isProspect:true},
];

const BP_NL_POS = {
  "Shohei Ohtani": {DHRank:1, RHPRank:26},
  "Rafael Devers": {DHRank:5},
  "Bryce Harper": {DHRank:7},
  "Kyle Schwarber": {DHRank:9},
  "Matt Olson": {DHRank:10},
  "Michael Busch": {DHRank:12},
  "Freddie Freeman": {DHRank:14},
  "Bryce Eldridge": {DHRank:16},
  "Sal Stewart": {DHRank:18},
  "Christian Yelich": {DHRank:20},
  "Iván Herrera": {DHRank:21},
  "Alec Burleson": {DHRank:23, OFRank:42},
  "Ryan Clifford": {DHRank:25},
  "Charlie Condon": {DHRank:27},
  "Spencer Steer": {DHRank:31},
  "Jonathon Long": {DHRank:33},
  "Andrew Vaughn": {DHRank:40},
  "Luke Adams": {DHRank:41},
  "Cam Collier": {DHRank:43},
  "Spencer Horwitz": {DHRank:44},
  "William Contreras": {CRank:2},
  "Hunter Goodman": {CRank:4},
  "Agustín Ramírez": {CRank:6},
  "Drake Baldwin": {CRank:8},
  "Will Smith": {CRank:9},
  "Francisco Alvarez": {CRank:14},
  "Rainiel Rodriguez": {CRank:15},
  "Moisés Ballesteros": {CRank:16},
  "Gabriel Moreno": {CRank:18},
  "Alfredo Duno": {CRank:19},
  "Dalton Rushing": {CRank:23},
  "Harry Ford": {CRank:25},
  "Ethan Salas": {CRank:31},
  "Tyler Stephenson": {CRank:33},
  "Carson Kelly": {CRank:35},
  "Sean Murphy": {CRank:36},
  "Adrian Del Castillo": {CRank:37},
  "Leonardo Bernal": {CRank:39},
  "Patrick Bailey": {CRank:40},
  "Ketel Marte": {"2BRank":2},
  "Brice Turang": {"2BRank":3},
  "Nico Hoerner": {"2BRank":6},
  "Luis García Jr.": {"2BRank":8},
  "Jordan Lawlar": {"2BRank":9},
  "Xavier Edwards": {"2BRank":11, SSRank:29},
  "Bryson Stott": {"2BRank":12},
  "Ozzie Albies": {"2BRank":15},
  "Matt McLain": {"2BRank":16},
  "Brandon Lowe": {"2BRank":17},
  "Brendan Donovan": {"2BRank":19},
  "Brett Baty": {"2BRank":21, "3BRank":20},
  "Tommy Troy": {"2BRank":23},
  "Otto Lopez": {"2BRank":26, SSRank:53},
  "Aroon Escobar": {"2BRank":27},
  "Demetrio Crisantes": {"2BRank":30},
  "Jorge Polanco": {"2BRank":31},
  "Tommy Edman": {"2BRank":33},
  "Marcus Semien": {"2BRank":35},
  "Willi Castro": {"2BRank":40},
  "JD Dix": {"2BRank":42},
  "Nolan Gorman": {"2BRank":45},
  "Thomas Saggese": {"2BRank":46},
  "Jake Cronenworth": {"2BRank":48},
  "Austin Riley": {"3BRank":4},
  "Manny Machado": {"3BRank":5},
  "Noelvi Marte": {"3BRank":8, OFRank:26},
  "Matt Shaw": {"3BRank":13},
  "Matt Chapman": {"3BRank":16},
  "Mark Vientos": {"3BRank":18},
  "Alec Bohm": {"3BRank":21},
  "Brady House": {"3BRank":23},
  "Jacob Reimer": {"3BRank":24},
  "Caleb Durbin": {"3BRank":26},
  "Max Muncy": {"3BRank":30},
  "Alex Freeland": {"3BRank":31},
  "Brock Wilken": {"3BRank":32},
  "Connor Norby": {"3BRank":33},
  "Ronny Mauricio": {"3BRank":34},
  "Andrew Fischer": {"3BRank":36},
  "Elly De La Cruz": {SSRank:2},
  "Konnor Griffin": {SSRank:4},
  "Francisco Lindor": {SSRank:6},
  "C.J. Abrams": {SSRank:7},
  "Trea Turner": {SSRank:8},
  "Geraldo Perdomo": {SSRank:10},
  "Mookie Betts": {SSRank:12},
  "Jesús Made": {SSRank:13},
  "JJ Wetherholt": {SSRank:17},
  "Ezequiel Tovar": {SSRank:20},
  "Aidan Miller": {SSRank:21},
  "Willy Adames": {SSRank:22},
  "Luis Peña": {SSRank:24},
  "Josuar Gonzalez": {SSRank:27},
  "Jett Williams": {SSRank:28},
  "Eli Willits": {SSRank:31},
  "Dansby Swanson": {SSRank:33},
  "Masyn Winn": {SSRank:35},
  "Tyson Lewis": {SSRank:43},
  "Aiva Arquette": {SSRank:44},
  "Ethan Holliday": {SSRank:45},
  "Xander Bogaerts": {SSRank:46},
  "Cooper Pratt": {SSRank:47},
  "Emil Morales": {SSRank:48},
  "Steele Hall": {SSRank:51},
  "Kayson Cunningham": {SSRank:54},
  "Ha-Seong Kim": {SSRank:56},
  "Jhonny Level": {SSRank:57},
  "Juan Soto": {OFRank:1},
  "Corbin Carroll": {OFRank:3},
  "Ronald Acuña Jr.": {OFRank:5},
  "Fernando Tatis Jr.": {OFRank:6},
  "Jackson Chourio": {OFRank:7},
  "Kyle Tucker": {OFRank:8},
  "James Wood": {OFRank:9},
  "Pete Crow-Armstrong": {OFRank:10},
  "Jackson Merrill": {OFRank:13},
  "Oneil Cruz": {OFRank:15},
  "Michael Harris II": {OFRank:16},
  "Andy Pages": {OFRank:19},
  "Seiya Suzuki": {OFRank:23},
  "Kyle Stowers": {OFRank:27},
  "Carson Benge": {OFRank:32},
  "Edward Florentino": {OFRank:33},
  "Josue De Paula": {OFRank:35},
  "Eduardo Quintero": {OFRank:37},
  "Joshua Baez": {OFRank:38},
  "Dylan Crews": {OFRank:39},
  "Zyhir Hope": {OFRank:40},
  "Jakob Marsee": {OFRank:43},
  "Ryan Waldschmidt": {OFRank:45},
  "Teoscar Hernández": {OFRank:46},
  "Mike Sirota": {OFRank:50},
  "Daylen Lile": {OFRank:52},
  "Owen Caissie": {OFRank:59},
  "Brenton Doyle": {OFRank:61},
  "Sal Frelick": {OFRank:62},
  "Heliot Ramos": {OFRank:64},
  "Jordan Beck": {OFRank:66},
  "A.J. Ewing": {OFRank:67},
  "Justin Crawford": {OFRank:69},
  "Bryan Reynolds": {OFRank:70},
  "Ian Happ": {OFRank:71},
  "Mickey Moniak": {OFRank:80},
  "Slade Caldwell": {OFRank:81},
  "Kevin Alcántara": {OFRank:82},
  "Jung Hoo Lee": {OFRank:83},
  "Ramón Laureano": {OFRank:85},
  "Jhostynxon Garcia": {OFRank:87},
  "TJ Friedl": {OFRank:89},
  "Ethan Conrad": {OFRank:90},
  "Adolis García": {OFRank:91},
  "Victor Scott II": {OFRank:92},
  "Bo Davidson": {OFRank:94},
  "Jordan Walker": {OFRank:98},
  "Ryan O'Hearn": {OFRank:100},
  "Esmerlyn Valdez": {OFRank:101},
  "Lars Nootbaar": {OFRank:102},
  "Harrison Bader": {OFRank:104},
  "Roldy Brito": {OFRank:107},
  "Kemp Alderman": {OFRank:108},
  "Zac Veen": {OFRank:119},
  "Paul Skenes": {RHPRank:1},
  "Yoshinobu Yamamoto": {RHPRank:4},
  "Cristopher Sánchez": {RHPRank:6},
  "Hunter Greene": {RHPRank:10},
  "Logan Webb": {RHPRank:11},
  "Eury Pérez": {RHPRank:12},
  "Freddy Peralta": {RHPRank:15},
  "Jacob Misiorowski": {RHPRank:17},
  "Chris Sale": {RHPRank:18},
  "Spencer Schwellenbach": {RHPRank:20},
  "Nick Lodolo": {RHPRank:24},
  "Zack Wheeler": {RHPRank:25},
  "Jesús Luzardo": {RHPRank:27},
  "Nolan McLean": {RHPRank:28},
  "Spencer Strider": {RHPRank:30},
  "Emmet Sheehan": {RHPRank:31},
  "Chase Burns": {RHPRank:32},
  "Blake Snell": {RHPRank:35},
  "Bubba Chandler": {RHPRank:37},
  "Cade Horton": {RHPRank:39},
  "Nick Pivetta": {RHPRank:40},
  "Tyler Glasnow": {RHPRank:41},
  "Edward Cabrera": {RHPRank:42},
  "Michael King": {RHPRank:43},
  "Roki Sasaki": {RHPRank:49},
  "Sandy Alcantara": {RHPRank:51},
  "Thomas White": {RHPRank:53},
  "Brandon Woodruff": {RHPRank:55},
  "Jonah Tong": {RHPRank:56},
  "Jared Jones": {RHPRank:59},
  "Andrew Painter": {RHPRank:61},
  "Ryne Nelson": {RHPRank:62},
  "Corbin Burnes": {RHPRank:64},
  "Robbie Ray": {RHPRank:66},
  "Andrew Abbott": {RHPRank:72},
  "Shota Imanaga": {RHPRank:74},
  "Braxton Ashcraft": {RHPRank:78},
  "Liam Doyle": {RHPRank:79},
  "Robby Snelling": {RHPRank:83},
  "Aaron Nola": {RHPRank:84},
  "Joe Musgrove": {RHPRank:86},
  "Matthew Boyd": {RHPRank:89},
  "Kodai Senga": {RHPRank:92},
  "Quinn Priester": {RHPRank:93},
  "Logan Henderson": {RHPRank:94},
  "Gage Wood": {RHPRank:97},
  "Seth Hernandez": {RHPRank:98},
  "Clay Holmes": {RHPRank:99},
  "Brandon Pfaadt": {RHPRank:102},
  "Jarlin Susana": {RHPRank:104},
  "Jaxon Wiggins": {RHPRank:106},
  "Max Meyer": {RHPRank:108},
  "Brandon Sproat": {RHPRank:109},
  "Justin Steele": {RHPRank:112},
  "Zac Gallen": {RHPRank:116},
  "Luis Perales": {RHPRank:117},
  "Cade Cavalli": {RHPRank:119},
  "Christian Scott": {RHPRank:120},
  "Chad Patrick": {RHPRank:126},
  "Reynaldo López": {RHPRank:127},
  "Alejandro Rosario": {RHPRank:128},
  "Landen Roupp": {RHPRank:129},
  "Hurston Waldrep": {RHPRank:130},
  "Mitch Keller": {RHPRank:132},
  "Merrill Kelly": {RHPRank:134},
  "Matthew Liberatore": {RHPRank:135},
  "Dustin May": {RHPRank:136},
  "Didier Fuentes": {RHPRank:138},
  "Tyler Mahle": {RHPRank:139},
  "David Peterson": {RHPRank:140},
  "Chase Dollander": {RHPRank:142},
  "Rhett Lowder": {RHPRank:144},
  "Sean Manaea": {RHPRank:148},
  "JR Ritchie": {RHPRank:149},
};

const ESPN_BLURBS = {
  "Aidan Miller": "Power-and-patience shortstop who likely slides to third base long term. Miller emerged as a major prospect early in high school showing plus bat speed and raw power potential with a Josh Donaldson-like bat waggle. A fully healthy Miller showed plus run times and viable shortstop defense, posting 59 stolen bases. Projects for 25 homers with a strong on-base rate and real value in the field and on the bases. Reminds McDaniel of Josh Donaldson.",
  "Nolan McLean": "Two-way athlete with three breaking ball shapes — the modern playbook for a potential front-line starter. A supinator with huge athleticism, McLean fits the development profile several elite organizations have been running. His journey from raw arm to consensus top prospect came from pitch development breakthroughs. He and Chandler are a toss-up for the top pitching prospect in the sport. Reminds McDaniel of Dylan Cease.",
  "Sal Stewart": "A gifted hitter who has grown into big power but is just okay defensively. Projected as a third baseman trending toward first base, Stewart has above-average raw power now grading 60-65. His hands and arm are enough if lateral mobility improves. A right-handed Michael Busch type who has done nothing but hit at every level of the minors. Strong NL Rookie of the Year candidate.",
  "Rainiel Rodriguez": "Stout backstop with big in-game pop and a solid glove. Rodriguez posted 20 homers in 84 games across three domestic levels in 2025 as a teenager. Plus raw power with excellent in-game power traits — swing plane, hard-hit rate, barrels, pull/lift rate. Already a pretty good framer, solid blocker with solid-average arm strength. Projects as an above-average every-day catcher who might hit 30 homers one day. Reminds McDaniel of Shea Langeliers.",
  "Josuar Gonzalez": "Exciting young switch-hitting shortstop who could take a Jesus Made-level leap. Led the international class as the top signee, then posted 19 extra-base hits, 33 stolen bases, more walks than strikeouts in just 52 DSL games. Plus runner who looks like he can stick at shortstop. Above-average contact skills and power potential. Could be in the top 10 at this time next year if he performs well in Single-A.",
  "Jonah Tong": "Fastball/changeup righty starter with the right ingredients to make it work. Lightly regarded as a Canadian-born prep arm, his velo jumped after signing and his changeup became an out pitch. Gets huge extension from a high arm slot creating velocity and ride — both are plus pitches. Slow curveball is below average but his cutter could be most effective. Projects as a reliable No. 3 starter, possibly streaky. Similar type to Trey Yesavage.",
  "AJ Ewing": "The rare plus-plus runner in center field who also has power upside. Transitioned to full-time outfielder in 2025, projecting for above-average defense in center with a plus-plus run tool. Only hit 3 homers but already had slightly above-average exit velos relative to big leaguers at age 20. Stole 70 bases at an 86% clip — his baserunning value alone worth roughly 1.0 WAR. Power spike could be coming soon based on pull/lift numbers.",
  "Alfredo Duno": "Middle linebacker build with massive power, strong approach and traits to stick as a catcher. Played 113 games in Single-A as a 19-year-old with more walks than strikeouts and 18 homers. Projects for plus-plus raw power and already has the pull/lift traits to get to most of it in games. Plus pitch selection, plus arm, normal areas for improvement as a receiver. Young catchers don't tend to develop linearly, but the upside is enormous.",
  "Andrew Painter": "6-foot-7 potential front-line starter with four above-average pitches (95-98 mph fastball, cutter, slider, changeup) after returning from two missed seasons due to elbow surgery. His off-speed command wasn't fully back in Triple-A in 2025, but the components for starter-level command are present. Should de-emphasize his sweeper and benefit simply from being another year removed from surgery. Real shot to break camp in the Phillies' rotation.",
  "Liam Doyle": "Power lefty with plus stuff but some relief risk. Made the jump from 92.5 mph at Ole Miss to 95.5 at Tennessee in 2025, becoming the No. 5 pick. Fastball has lower-than-average release, well-above-average ride and plus velocity at 94-97, touching 100 mph. Slider is a 55 or 60 and lightly used splitter is above average. Effort in his delivery creates relief risk, but he'd likely be a good closer. Could see big league stints in shorter bursts late in 2026.",
  "Eli Willits": "Everything you want from a modern shortstop, with power as the question. Reclassified from 2026 class, making him among the youngest in the draft — the most important variable for a high school position player. Plus-plus runner, above-average arm, very likely to stick at shortstop long term. Made a ton of contact against pro-level velocity as a switch hitter. Power is the one question mark with 45-50 grade raw power projection. If he finds 15-20 homer power in a few years, he'll be a top prospect in the sport.",
  "Edward Florentino": "Big slugger with great power potential but unclear hit tool quality and positional home. Hit 16 homers across two levels as an 18-year-old with plus raw power projection and outstanding power traits. Stole 35 bases in 83 games — gets very different reports on his run tool and defensive outlook, splitting time between CF, 1B, and RF. Median answer is he settles in a corner outfield spot. Too early to know what direction we're headed, but a lot to like early in his career.",
  "Robby Snelling": "Steady potential third starter if the 2025 velo spike sticks. Acquired from San Diego in the Tanner Scott deal, his velocity jumped 2.4 mph in 2025, turning a fringy fastball into an above-average to plus pitch. Now has above-average big league stuff and his command held through the velo spike. Falls in the middle of a nice run of lefty starters close to sticking in the big leagues.",
  "Emil Morales": "A possible perennial All-Star shortstop who hits 25-30 homers every year, or a faulty hit tool undermines his career. Signed for $1.9M and won Dominican Summer League MVP, then hit .314 with 14 homers in 2025 but with a 27% strikeout rate. Has all the traits to project big homer totals — loft, pull/lift, hard-hit rate — but his pitch selection is also below average. The Dodgers are the right development group to shepherd him. Pieces are here for a top-10 prospect if everything clicks.",
  "Ethan Holliday": "A polarizing player who could be an All-Star or not hit much at all. Famous family name with a 65-grade power projection and pretty swing. Posted a 39% strikeout rate in 18 games after signing. Could dial in his mechanics at each level like Austin Riley once described, or the analytical teams' concerns about his summer performance could prove correct. Easily a top-10 prospect or not in the top 200 at this time next year.",
  "Jaxon Wiggins": "Power righty starter with big stuff but real relief risk. Sits 95-99 and hits 101 mph with huge extension from a very high arm slot — a plus pitch thrown about 70% of the time. Cutter/slider hybrid is above average. Command questions have continued with 4-6 walks per nine going back to Arkansas. At least a good multi-inning reliever with plenty of talent; could become a starter if he can be in the zone more and trust his offspeed stuff.",
  "Seth Hernandez": "Potential front-line starter who's years away, but with a knockout changeup and huge velocity. Became the top prep arm in the 2025 draft by a large margin. Fastball hit triple digits in showcases, sitting 94-98 mph with a plus-plus changeup he'll throw in any count to either side. Improved his breaking ball after being told it wasn't good enough. His athleticism as a position player is a strong indicator of adjustability. Reminds McDaniel of fellow Pirates RHP Jared Jones.",
  "Jhonny Level": "High probability big leaguer who can really punish a mistake pitch. Swing is actually decently level — should add more loft to maximize his above-average raw power. Pretty much physically maxed out and likely slides to second base at some point. Ranked despite limited tools because he can really hit and has a good feel for the game. Projects for above-average contact, on-base skills, and 15-20 homers while stealing some bags. Safe bet to move quickly through the minors.",
  "Joe Mack": "Steady, power-over-hit every-day catcher with a big arm. Has a plus arm and is a solid framer ready to step into a big league role at some point in 2026 after 99 games at Triple-A. Has above-average raw power and all the traits to get to 20-plus homers, but that's part of why he's a below-average hitter — something like .235 or .240 in the big leagues.",
  "Ryan Waldschmidt": "Potential solid regular big league left fielder as soon as this summer. Late riser in the 2024 draft at Kentucky whose plus contact metrics, plus exit velos and above-average speed were all clear despite questions about his defense and swing. Had almost as many walks as strikeouts with 18 homers and 29 stolen bases across High-A and Double-A in 2025. Projects to hit 20-25 homers with roughly average on-base percentage and some base value.",
  "Logan Henderson": "Fastball/changeup righty who has outperformed his draft status and looks like a solid starter. Despite below-average velocity (91-95 mph), his heater has excellent shape and he commands it well. Changeup is a plus pitch. Threw those two pitches 85%+ of the time in big league starts. His cutter and slider are 40-45 grade but useful in small doses. Unusual approach but it has worked at every level.",
  "Jeferson Quero": "A lower-end starter projection still present after missing 1.5 seasons due to injuries. Shoulder injury in 2024 diminished his arm strength from above-average/plus to well-below-average, though still with quick release and solid accuracy. Some hope the arm will rebound in 2026. Plus contact skills and average raw power with good feel for getting to it in games. Good shot at being a regular as soon as 2026 despite variance in projection.",
  "Josue De Paula": "Type: Yordan Alvarez, if it clicks. Doesn't offer much in defensive value or foot speed (though stole 32 bases), but rare offensive upside. Home run figures still a bit low (12 in 2025) as his swing plane is still flatter than ideal for his 30-homer potential — often the last adjustment for power hitters. Could settle for 20-something homers and a high OBP. Should open 2026 in Double-A and knocking on the door of the big leagues by year's end.",
  "Zyhir Hope": "Massive power and plus speed, but hit tool and defensive questions. Low-profile $400K 11th-round pick who was dealt with Jackson Ferris in the Michael Busch trade. 25-30 homer upside despite hitting only 13 homers, as he has all the components for a power spike soon. Plus runner who may lose a step given his muscular build. Plus arm plays anywhere but defensive reads limit him to right field. Main issue is bat-to-ball ability, a tick or two below average.",
  "Mike Sirota": "Plus raw tools, but big questions on the hit tool and medium-sized questions about his defense. 2024 third-rounder from Northeastern with first-round buzz; acquired by Dodgers in the Gavin Lux deal before he played a pro game. Posted a 1.068 OPS across both A-ball levels but played only 35 games above Single-A due to a knee injury. Hit tool questions remain (40-grade, roughly .225 average projection) but has a very good eye, real bat speed, plus raw power, plus speed, plus arm and a shot to stick in center.",
  "Cam Caminiti": "Smooth, projectable, athletic lefty with three good pitches who could make the leap at any moment. Sits 92-95 touching 97 mph with an improving average sweepy slider and average changeup. Reclassified into the 2024 draft, making him one of the youngest in the class. Chose to develop as a strike thrower with multiple pitches rather than chasing velocity. Adding an upper-80s cutter in 2026 — early data looks positive. Front-line potential if everything clicks, solid back-end starter if it doesn't.",
  "Bryce Eldridge": "Big league ready at 6-foot-7 with plus-plus power and a decent approach, but little else. Shot through the minors faster than expected, playing 66 Triple-A games as a 20-year-old. A 35-40 grade hitter projecting a .230 average with a decent walk rate and 20-30 homers. Below-average runner and first baseman. Question is whether he brings enough beyond home runs. Being in the big leagues while peers are in college is a good signal he'll reach his potential.",
  "JR Ritchie": "Six-pitch righty with starter traits fully back from elbow surgery and ready to join the big league rotation. Threw 140 innings split across High-A, Double-A and Triple-A in 2025 — proving durability after only 20 pro starts in his first 2.5 seasons. Fastball is fringy to average (92-95 mph), sweepy slider around average, curveball and changeup flash above average, cutter flashes average. More of a solid fourth starter as described; often the second full year after elbow surgery is when everything comes back.",
  "Didier Fuentes": "Fastball-dominant starter who probably has enough off-speed to be a third/fourth starter. Listed at 6-foot but gets almost 7 feet of extension, creating excellent plane for his plus 94-97 mph heater that hits 98. Throws it two-thirds of the time and commands it well. Other pitches (sweepy slider, slurve, cutter, splitter) are 45-50 grade but play a role. Release profile similar to Bryan Woo, stuff similar to Joe Ryan — a profile that sleeper prospects have used to become standout starters.",
  "Joshua Baez": "A 6-foot-3, 220-pound bomber with plus-plus raw power projection who made breakthroughs with health and contact in 2025. Played 117 games, hit 20 homers, stole 54 bases and posted an .884 OPS after years of injuries and 35% strikeout rates. Tweaked his setup enough to project continued improvement. Continuing to make the most of average speed on the bases and is passable at all three outfield positions with a plus arm. Could be a streaky type but has righted the ship.",
  "Bishop Letson": "Lanky righty with massive extension and starter feel who has above-average stuff that could be plus as he adds more strength. 11th-round pick who broke out in 2025, reaching Double-A as a 20-year-old. Gets within an inch or two of the best extension in all of pro baseball, helping his fastball shape. 92-96 mph fastball plays above average due to shape and command. Above-average-to-plus sweeper. Missed much of 2025 with a shoulder issue making just 11 appearances. Front-line potential presuming health in 2026.",
  "Luis Pena": "Well-rounded, young potential shortstop. One of the bigger success stories in recent memory, going from an $800K signee to a top-100 prospect in roughly one year. Plus runner with a shot to stick at shortstop, though trending more toward second baseman. Splitting the difference in tools profile between top pick Eli Willits (hit over power) and No. 4 pick Ethan Holliday (power over hit) but with much more pro performance. Might hit 20 homers depending on how his hitting approach develops.",
  // 101-200 NL players - brief descriptions
  "Tommy Troy": "Ranked #102 on ESPN's 101-200 list. Infielder listed at 2B for the Diamondbacks, seen as a potential 2026 Rookie of the Year candidate with Triple-A experience.",
  "Jefferson Rojas": "Ranked #107 on ESPN's 101-200 list. Shortstop prospect in the Cubs organization.",
  "Gavin Fien": "Ranked #117 on ESPN's 101-200 list. Savvy-hitting third baseman for the Nationals with some power and defensive value. Listed as a potential riser into the top 50.",
  "Steele Hall": "Ranked #126 on ESPN's 101-200 list. Shortstop in the Reds organization, noted for stolen base upside.",
  "Jackson Ferris": "Ranked #128 on ESPN's 101-200 list. Left-handed starter for the Dodgers who has thrown 126+ innings in each of the past two seasons. Fourth-starter-type stuff with starter command. Highlighted as the prospect most likely to throw 200 innings in a season from this group.",
  "Jacob Reimer": "Ranked #138 on ESPN's 101-200 list. Third baseman in the Mets organization.",
  "Andrew Fischer": "Ranked #155 on ESPN's 101-200 list. Third baseman in the Brewers organization.",
  "Gabriel Rincones Jr.": "Ranked #168 on ESPN's 101-200 list. Right field prospect in the Phillies organization, listed as a potential 2026 Rookie of the Year candidate.",
  "Gage Wood": "Ranked #169 on ESPN's 101-200 list. Right-handed pitcher in the Phillies organization, listed as a potential elite closer from this group.",
  "Tyson Lewis": "Ranked #170 on ESPN's 101-200 list. Shortstop in the Reds organization, noted for stolen base upside.",
  "Gavin Kilen": "Ranked #173 on ESPN's 101-200 list. Shortstop in the Giants organization.",
  "Esmerlyn Valdez": "Ranked #175 on ESPN's 101-200 list. Left field prospect for the Pirates, 26 homers plus 8 in the Arizona Fall League — noted as having MLB home run crown potential.",
  "Hunter Barco": "Ranked #181 on ESPN's 101-200 list. Left-handed pitcher in the Pirates organization, listed as a potential 2026 Rookie of the Year candidate.",
  "Owen Murphy": "Ranked #192 on ESPN's 101-200 list. Right-handed pitcher in the Braves organization.",
  "Brandon Clarke": "Ranked #193 on ESPN's 101-200 list. Left-handed pitcher in the Cardinals organization (acquired from Red Sox in Sonny Gray deal). 6-foot-4 lefty with huge extension, lower arm slot, two differently shaped sinkers up to 100 mph and a sweeper and changeup. Listed as most likely to become an elite closer from the 101-200 group.",
  "Aroon Escobar": "Ranked #197 on ESPN's 101-200 list. Second baseman in the Phillies organization.",
  "Cam Collier": "Ranked #187 on ESPN's 101-200 list. First baseman/third baseman in the Reds organization.",
};

const LAW_BLURBS = {
  "Konnor Griffin": "The most exciting prospect since Mike Trout. Griffin was the No. 9 pick in 2024 and hit .338/.396/.536 in Low A, .325/.432/.510 in High A, and .337/.418/.542 in 21 Double-A games. It's probably 80 power and definitely 80 speed, with a 70 arm. He's shown exceptional ability to make adjustments — ending the year with just a 21% chase rate on pitches well out of the zone. He bars his lead arm, but nothing has stopped him from hitting. Likely sticks at shortstop as a plus defender, posting high OBPs and hitting 25+ homers a year.",
  "Aidan Miller": "Power-hitting shortstop who improved in almost every aspect of the game over two full seasons. Miller struggled early in Double A with a 26% strikeout rate, then lowered his hands and increased his leg kick at the All-Star break — posting a .307/.443/.511 line in the second half. He's at least a plus defender at shortstop and boosted his game speed to plus, leading to 59 steals in 74 attempts. He rarely deviates from his approach even when struggling, with strong swing decisions that should translate to a high OBP. May not need a full year at Triple A — there's a good chance he's the Phillies' best shortstop option by July 1.",
  "JJ Wetherholt": "The Cardinals' steal at No. 7 in the 2024 draft. Wetherholt hit .300/.425/.466 in Double A (more walks than strikeouts) and .314/.416/.562 after a midseason promotion to Triple A. He won't play shortstop with Masyn Winn ahead of him, but has the hands and instincts for second or third. Not huge raw power, but his 49% hard-hit and 12.6% Barrel rates were well above Triple-A medians. He expands the zone too much with two strikes for a hitter with his profile — but he's the NL prospect Law feels most confident will win a batting average title someday.",
  "Eduardo Quintero": "The Dodgers are at it again — signed for $297,500 out of Venezuela, now one of the best prospects in baseball. Originally a catcher, the Dodgers moved him to the outfield where center is a viable outcome. He's an advanced hitter already starting to generate in-game power at age 19. His 88 walks were the fourth-most of any teenager in the minors, swinging at just 37% of pitches and only 62% of pitches in the zone — deep in Juan Soto territory. Open stance, excellent hip-shoulder separation when he closes it, and can drive the ball to all fields. Easy All-Star if he sticks in center.",
  "Nolan McLean": "McLean's path from the Oklahoma State bullpen (25⅓ career innings in college) to the Mets' rotation is remarkable. He's gone from a two-pitch guy to showing six pitches, with the four-seamer still a plus pitch, a bigger-breaking sweeper, a new curveball with huge two-plane break, and a tumbling changeup he barely needed in his MLB debut. Elite athlete (former third baseman/reliever), incredible capacity to make adjustments. The command is the one thing separating him from a true No. 1-2 starter, and he's already improved in so many ways. High floor as a No. 3 starter with top-of-rotation ceiling given more repetitions.",
  "Sal Stewart": "Stewart hit at every level in the minors, never posting an OBP below .377 at any stop, and capped his rise with 10 homers in 38 Triple-A games before a September call-up. He makes frequent hard contact — 21% Barrel rate in Triple A, peaking at 113.7 mph — and even in his MLB debut he was barreling 17% of balls in play. Not pretty, but he makes it work with great base instincts and solid third-base defense. He murders fastballs, hits other pitch types well enough for high averages, and projects to 25 or so homers a year. Even at first base, he has a real chance to be a star.",
  "Josue De Paula": "De Paula's 2025 was more plateau than growth — hamstring issues limited him to 99 PA after the All-Star break. But he still hit .263/.406/.421 in High A with almost as many walks as strikeouts at age 20. Incredibly disciplined: 68% zone-swing rate, 14% chase rate on balls out of the zone (8% on pitches well outside). He hits the ball extremely hard but only 12 homers in 102 games — the ceiling comes down to converting elite discipline into greater damage, maybe 25-30 homers in the best scenario. Sneaky-good basestealer despite 40-45 speed. Probably an adequate corner outfielder rather than first base. Ceiling is enormous with the right physical development.",
  "Andrew Painter": "Painter returned in 2025 after two lost seasons to Tommy John surgery, making 26 starts (22 in Triple A) and throwing 118 innings — without incident from a health standpoint. He's still sitting 95-98 with a hammer curveball. The problem: a 5.40 ERA that wasn't bad luck — he gave up 18 homers on poor command and pitch selection issues. Law thinks his curveball and slider are muddled together so neither is as effective as it could be. He does have a plus changeup. His ceiling hasn't changed from pre-TJ, but the probabilities have shifted — he might need more time to reach the No. 1 upside, or is slightly less likely to get there at all.",
  "Bryce Eldridge": "Eldridge has huge offensive upside but the Giants' handling of him is baffling. After starting 2025 wisely in Double A, San Francisco promoted him to Triple A after just 34 games, where he struck out 30.8% of the time including a 54.1% whiff rate on breaking balls. When he puts the ball in play it's elite contact: max EV 114.6 mph, EV50 of 104.8 mph (would rank top 10 in the majors). He's a work in progress at first base — still a high school DH/pitcher at heart — and has below-average speed. All pressure is on the bat. Law is still in despite the negatives: the foundation for a massive power hitter, a lineup anchor for a long time, if he gets the development time he needs.",
  "Liam Doyle": "The No. 5 pick in the 2025 draft out of Tennessee had the best fastball in the class — sitting 96-99, living up at the top of the zone, missing bats over 40% of the time. He has four pitches: a plus splitter, average-to-above-average slider, and potentially plus cutter. He throws everything for strikes to both sides of the plate. Some teams worried about repeating his delivery as a starter, which Law didn't share — the main risk is that he throws so hard all the time. Needs to tighten up the slider and separate it from the cutter. Don't be surprised if he debuts in the majors this year. At least No. 2 starter upside.",
  "Luis Pena": "Overshadowed by Jesus Made playing to his left, but an outstanding young hitter with plus-plus speed and surprising pop from a strong lower half. Pena hit .308/.375/.469 in Low A with an impressive 13.3% strikeout rate — only one teenager at the level struck out less often. His aggressive approach with excellent hand-eye coordination shows — High-A pitchers exploited his willingness to expand the zone after a midseason promotion. Short swing geared toward contact over power, but with natural loft and the ability to make a bigger swing when he sees something to drive. Best fit is second base given his average arm. Law believes strongly in the hit tool: a plus hitter for average with 10-15 homers and a slew of stolen bases.",
  "Rainiel Rodriguez": "The one Cardinals players know as 'Hulk' — nickname earned both by physique and by hitting 20 homers in 84 games before his 19th birthday. Offense-first catcher who projects to stay behind the plate, though there's a chance his bat is so advanced the Cardinals move him to accelerate his arrival. Hits the ball extremely hard — topped 111 mph with an EV50 of 91.3 in the Florida State League. Strong contact skills and feel for the strike zone. Short swing with a big finish, pulling the ball in the air at a high rate with power the other way as well. If he stays a catcher, he's an All-Star. If he doesn't, he might still be one. Law projects he'll lead all minor-league catchers in homers this year.",
  "Cam Caminiti": "Atlanta's 2024 first-round pick is now their best prospect. Sits 92-95 from a low three-quarters slot with a plus changeup — hitters whiffed on it 50% of the time they swung. His sweeper grades out at 55-60 on paper (scouts range from average to plus) but plays more as average currently. The low slot helps the sweeper against lefties, and he comes slightly across his body — lefties hit just .184/.283/.207 against him while righties hit .251/.328/.371. An excellent two-way athlete in high school. Getting him more online to the plate would improve results against righties. Most importantly, he's passed the biggest test for high school pitchers: surviving the first year without injury. One of the top lefties in the minors by next spring.",
  "Zyhir Hope": "Hope spent almost all of 2025 in High A, which is where he needed to stay. Acquired from the Cubs in the Michael Busch trade. He has electric bat speed and is an excellent athlete from a small town in Virginia — not supposed to be this advanced as a hitter. His whiff rate and strikeout rate rose as he was vulnerable to fastballs up and had no real two-strike approach. That said, he knows the strike zone better than anyone anticipated: 20% chase rate and 14.9% walk rate. An incredible athlete and very strong — likely to make a ton of hard contact. Law bets he ends up hitting for average with a ton of line drives rather than consistently getting to 25-plus homers.",
  "Josuar Gonzalez": "The Giants signed Gonzalez in January 2025 for $2,997,500 — their largest international bonus at the time. He starred in the Dominican Summer League, hitting .288/.404/.455 with plate discipline, some power, and feel to switch-hit from both sides. Real strength in his wrists already for at least 55 power — projects to 20-25 homers. He might be an 80 defender at shortstop already, with outstanding actions and instincts and plus speed. A Jesus Made-type who could shoot into the top 10 a year from now if he continues to produce in the Arizona Complex League or Low A.",
  "Ethan Holliday": "The No. 4 pick in 2025 struggled mightily in his pro debut — the Rockies sent him to Low A and he struck out 33 times in 84 PA (39.3%), even struggling against good fastballs. He has plenty of bat speed and 70 raw power, but was trying too hard to launch to his pull side, flying open and creating a hole on the outer third. He didn't chase excessively even in his debut (25% overall, 16% well outside), consistent with his amateur profile. He won't stick at shortstop given his size — third base best case, right field a realistic outcome. Near-universal sentiment after his debut is that he's a much higher-risk prospect than it seemed. Law had him tops in the 2025 class pre-draft. 30-homer upside is still there but so is significant bust risk.",
  "Kevin Alcantara": "Alcantara's first full Triple-A season went reasonably well despite a sports hernia, hitting .266/.349/.470 with a max EV of 112.3 mph. He struck out 29.8% but improved his swing decisions in the second half, cutting his chase rate by four points. Still lanky with enormous power upside — plus runner and defender in center who might lose a half-grade as he gets bigger. Potential for 30-plus homers with strong doubles and defense. More risk than most ahead of him, and he's reaching the point where he needs to take a big offensive leap. The option rules are a concern — the Cubs will likely need a fourth option year, meaning the clock is ticking on his development.",
  "Edward Florentino": "Signed for $395,000 in January 2024, Florentino broke out in 2025 — hitting .347/.442/.642 in the Florida Complex League and .262/.380/.503 in Low A before his 19th birthday. Swings hard and connects often, with a whiff rate of just 16.3% in Low A while flashing plus power. He's a 40 runner who won't stick in center — likely a power-hitting corner outfielder or first baseman. Huge platoon split (hits lefties poorly) but with fewer than 100 career PA against southpaws, not a concern yet. The ceiling is enormous: a power hitter who also hits for high batting average.",
  "Jett Williams": "Williams bounced back from an injury-shortened 2024 to hit .281/.390/.477 in 96 Double-A games, then .209/.285/.433 in Triple A. He's a 70 runner who swings hard to produce more power than expected from his frame — 17 homers in 2025 with a max EV of 108.4 mph. He's probably best suited to center field where his speed is most valuable. Even in his rough Triple-A stint he didn't whiff or chase excessively. An everyday player whether in center or at second, with excellent chance to be an above-average regular as long as he keeps taking walks and making hard contact.",
  "Charlie Condon": "Condon broke his wrist making a diving catch in spring training, missing seven weeks. He hit well in High A with diminished power, then struggled against off-speed stuff in Double A (.235/.342/.465). He has electric bat speed and hammers fastballs — 70 power in college — but moved his hands back up in 2025 after dropping them in his draft year, which may explain the breaking-ball trouble. He bounced back some in the AFL, reaching 111.6 mph. Good enough athlete for a corner, though the Rockies played him at first base (a position of need). Law still believes: 30-plus homer upside, patience for high OBPs even at .240-.250.",
  "Ryan Waldschmidt": "Ranked No. 11 on Law's draft board in 2024. Waldschmidt has a .426 OBP in pro ball, better athleticism and center-field defense than expected after recovering from a torn ACL. Excellent feel for the strike zone — chasing pitches well out of the zone just 12% of the time. Double-A pitchers showed he needs to work on picking up spin. His raw statlines were inflated by Amarillo's hitter-friendly conditions — all 9 Double-A homers came at home. No stride, just a heel-tap, still getting to above-average power. Law believes in his bat and patience but wouldn't expect a race to the majors. Looks like a solid regular with above-average corner defense, All-Star potential in homer seasons.",
  "Thomas White": "White sits 95-97 with a very easy arm stroke, and his sweeper (plus, with big tilt and horizontal break — reminiscent of Andrew Miller's slider at the same stage) paired with a changeup that generated more whiffs in Double A. He struck out 39% of batters in Double A but walked 12.6%. In his two Triple-A outings he walked 10 and struck out 17 — misses bats at a very high rate but needs to work in the zone more consistently. He's been a big kid since the draft, at 6-5, 240, and is still learning his body. Seen him twice in Futures Games — hasn't thrown strikes either time. No. 2 starter upside with a wide range of outcomes depending on command development. One of the top lefty prospects in baseball.",
  "Justin Crawford": "Crawford led Triple-A hitters in batting average at .334, with above-average walk and strikeout rates. He's an 80 runner and 70 defender in center with good instincts. Hits the ball much harder than his low ISOs imply — but hits the ball on the ground a 'stupid amount' of the time (60% ground ball rate). He has too much raw power to keep hitting like this — his high-hands setup and contact-first swing actively work against getting to his power. He'd still be a 2+ WAR player on speed, defense and contact alone, but it's long past time to rework his swing. If he ever lifts the ball more, he could be a star.",
  "Moises Ballesteros": "Very easy to dismiss Ballesteros's body — but man can he hit. He's aggressive with excellent hand-eye coordination that lets him hit even pitches out of the zone. Short path to the ball (helps as a 5-8 hitter), quick hands, lets the ball travel before committing. He won't stick behind the plate — not a good receiver or blocker — but is surprisingly OK at first base, maybe catching once a week. Law projects a high average with 12-18 homers a year and consistently high contact rates. At least a solid regular at first.",
  "Mike Sirota": "Plus raw tools but big questions on the hit tool and medium questions about his defense. Third-round pick from Northeastern with first-round buzz, acquired by the Dodgers in the Gavin Lux deal. Hit a 1.068 OPS across both A-ball levels but only 35 games above Single-A due to a knee injury. Hit tool questions remain (40-grade, roughly .225 average projection) but has a very good eye, real bat speed, plus raw power, plus speed, plus arm and a shot to stick in center. One of those players where everything else is so good that an average hit tool might still make him an above-average regular.",
  "Joe Mack": "Mack might be the rare high school catcher (No. 31 pick, 2021) who pans out as a catcher in the big leagues. Plus defender with pull power to get to 20 homers — more than enough to be a regular right now. Very pull-oriented swing that puts the ball in the air, probably at the cost of some contact. He started chasing more pitches out of the zone last year and still needs to improve contact on pitches in the zone (77.9% contact rate, well below MLB median). He nailed a third of opposing basestealers. The outstanding question is game-calling — the Marlins, bafflingly, have coaches call pitches in the farm system, so Mack hasn't been able to develop that skill. A potential 20-homer catcher who saves runs on defense; whether he's more than that depends on his swing decisions.",
  "Eli Willits": "The No. 1 pick in the 2025 draft, Willits is a true shortstop with easy hands, a plus arm and plus speed — a 55/60 defender now who could be a 70 in the majors. Compact swing oriented toward contact rather than power, without a lot of lift, although he has room to fill out his lower half. The Nats sent him to Low-A after the draft and he hit .300/.397/.360 in 58 PA with a 20.7% strikeout rate — very promising for a 17-year-old who'd just been playing high school ball. A very likely shortstop with strong contact skills, utility infielder floor, 55/above-average upside if he adds the strength to be a consistently high-average, high-OBP hitter.",
  "River Ryan": "Ryan had Tommy John surgery in August 2024 and should be ready to pitch in some role this spring after hitting 100 mph during rehab. If completely healthy, he might be the No. 1 pitching prospect in baseball. Above-average to plus stuff across the board: upper-90s four-seamer with ride, slider, cutter (new in 2024), two-plane curveball and changeup. Outstanding athlete — was a full-time infielder at UNC-Pembroke until his draft year. At age 27, the oldest player on the list. Could be a No. 2 starter or even better if fully healthy, but health is the key variable.",
  "Robby Snelling": "Snelling was on Law's top 100 before dropping off after losing several mph off his fastball in 2024 (which preceded his trade from San Diego to Miami). The Marlins did well — his velocity came back, sitting 94-95 in Triple A with a plus slider and average changeup. Throws strikes across the board. The four-seamer is a high-spin pitch that rides at the top of the zone and misses bats. The changeup is his worst pitch but showed no platoon split in the minors. A premium athlete — also a quarterback and linebacker in high school. Could be a No. 5 starter right now with a realistic No. 3 ceiling.",
  "Emil Morales": "Born in the Canary Islands, signed for $1.897 million in January 2024 and has done nothing but hit at three stops — including a .339/.420/.548 line in 143 Low-A PA at the end of 2025. Extremely strong already, generating power with both his legs and arms, big leg kick and massive hip rotation. Peak EV over 110 mph as an 18-year-old. He's a big kid already — third base his best long-term option, or possibly the outfield. Some mechanical things to smooth out, and off-speed recognition will take time (41% whiff rate on non-fastballs in Low A). But hitting so well, so quickly, from a non-traditional baseball country is a tremendous sign. At least 30-homer upside, with the hit tool more advanced than it looked even a year ago.",
  "Gavin Kilen": "A top-10 talent in Law's 2025 draft view, a steal for the Giants at pick No. 14. One of the best hitters in the SEC last spring — rarely swung and missed while showing surprising power for his frame. Got stronger after transferring to Tennessee, adding 2 mph to his average EV and maxing out over 110 mph, all while striking out just 11% of the time. Played more second than short at Tennessee; there's no realistic chance he sticks at shortstop (doesn't have the arm or lateral range). Played through a bone bruise from the SEC championship game in his 10-game pro debut. High-floor player: excellent chance to be an everyday second baseman thanks to high contact rates, above-average power and at-worst solid-average defense.",
  "Ethan Salas": "Salas missed nearly all of 2025 with a stress fracture in his lower back, playing just 10 games. He's still young — turning 20 this June — and would still be a college sophomore. The only place he's really hit was Low A in 2023, and he didn't hit well in High A in 2024 at age 18. When healthy, he's a plus defender with a good feel for the strike zone and raw power that flashes in BP but hasn't shown up in games. Law doesn't like giving up on prospects this young without clear evidence they can't hit. His 2026 season isn't make-or-break but will be significant for everyone's projections — we haven't had enough data in 18 months.",
  "Jonah Tong": "Tong led all minor-league baseball with 179 strikeouts thanks to a very high arm slot and plus extension — giving his 94-96 mph fastball nearly 20 inches of induced vertical break and a 36% whiff rate in the minors. His changeup wouldn't be plus on its own but plays up enormously because hitters can't distinguish it from the fastball out of his hand. Very north-south; the Mets are developing a slider or sweeper to force hitters to think in four directions. His command improved dramatically — from 22% walk rate in 2023 to 10.6% last year. Law doesn't usually rank over-the-top guys this high (most end up relievers), but Tong's stuff is on another level. At least a mid-rotation starter, could be a No. 2 if he finds a suitable breaking ball.",
  "Jeferson Quero": "Quero was a top-20 prospect before tearing his throwing shoulder labrum in April 2024. His return in 2025 was a mixed bag — he had limited power for the first two months, then started driving the ball (.250/.339/.470 in the second half, with average EV rising from 85 mph to 88.9 mph). His caught-stealing rate dropped from 35% in Double A in 2023 to 19% in Triple A last year — arm strength is probably the least likely aspect to return to pre-injury levels. He's always been a high-contact hitter (36% chase rate but only 14% strikeout rate because he rarely misses in the zone). Law believes the bat will keep coming back, but if Quero has to change positions, his value is quite a bit lower than it seemed two years ago.",
  "Brandon Sproat": "Sproat throws a 95-96 mph sinker and has been up to 98-99 on his four-seamer. The Mets gave him a sweeper and harder slider that helped him succeed in Triple A and reach the majors. He has a five-pitch mix — the hard slider (maybe a cutter) is the weakest right now but potentially a weapon against lefties, who did hit him hard at both stops in 2025. Built like a starter with a starter's stuff. Developing command and finding a pitch to retire lefties will determine whether he's an elite starter, a mid-rotation guy or a bulk reliever. Law thinks the middle outcome is most likely: an Edwin Jackson-type who seems like a No. 2 but whose command knocks him to a No. 4, with the upside Jackson had but never fully reached.",
  "Gavin Fien": "The best high school hitter in the 2025 draft class entering the spring — hitting well in every way against the best pitching the previous summer and fall. Got acquired by the Nationals in the MacKenzie Gore deal with Texas. He didn't hit as well in his senior year and slid to pick No. 12 (Rangers). Law is a big believer: fantastic swing and advanced approach, rarely chasing pitches outside the zone, strong feel for contact. Some length to the ball last spring messed with his timing and cost contact quality. Projects to plus power, already showing above-average power as an amateur — a 20-homer guy with high batting averages if the Nationals just get him back to where he was in 2024. Won't stay at shortstop (probably third base), with 70 arm. Law is a big believer in his bat.",
  "Jefferson Rojas": "Rojas signed with the Cubs for $1 million in January 2022 and went right to Low A in 2023. Wasn't ready for High A in 2024, but returned there in 2025 and had an excellent half-season, hitting .278/.378/.492. Stronger now and making excellent swing decisions — 21% whiff rate, 22% chase rate. Eight of his 11 homers came on fastballs or cutters, showing plus power when his arms are extended. Likely tops out as an average defender at shortstop, but his bat profiles as average or above-average at second or third. The feel for the strike zone is a great foundation, and Law expects much better results the second time around Double A.",
  "Alfredo Duno": "Huge power — led the Florida State League in homers, walks, doubles, OBP and slugging in a repeat Low-A run. He hits the ball extremely hard: average EV 91.2 mph, peak 111.3 mph, hard-hit rate 48.6%. The patience is real, rarely swinging at pitches out of the zone, but swings so hard he whiffed on 31% of all swings. He's enormous already as a teenager — at least 260 pounds — and the odds are that increases from here. Plus arm strength that plays down in games due to accuracy and release time. Law is skeptical he can stay behind the plate given his size and movement, but is not skeptical about the bat: he's going to hit more than enough to profile anywhere, even as a DH.",
  "Aroon Escobar": "Escobar spent 2024 in the Florida Complex League hitting .338/.495/.481 in 24 games before shin splints ended his year. In 2025 he hit well enough to finish the year in Double A at age 20. He's a hitter in the truest sense — his calling card is the ability to put the ball in play and hit for average, with sneaky power from a pull-oriented approach (all but one homer to the pull side, peak EV 110.8 mph). His plan is to make contact, but expanded the zone with two strikes in 2025 and right-on-right sliders gave him trouble. Defense is average at second base — fits a strong regular profile with a chance for occasional All-Star appearances thanks to 15-20 homer power.",
  "Seaver King": "King's first full minor-league season was mostly a fiasco — someone in the Nats' organization tried to get him to pull the ball in the air more, leading to a 2-for-26 start and a .233/.287/.313 line in Double A. Silver lining: he proved himself a plus-plus shortstop defender with excellent range, quick actions, and 30 steals in 34 attempts. He reset in the Arizona Fall League and was a completely different hitter — finished top 10 in the AFL in average, OBP and slugging, with above-average power and a 25% chase rate (down from 35% in-season). Law is betting the AFL version is the real Seaver King, not the one who couldn't hit the broadside of a barn in April.",
  "AJ Ewing": "The Mets took Ewing in the fourth round in 2023, and his full-season debut in 2024 was not promising — but Law noted he probably needed the defunct short-season level and was still young enough to turn it around. He showed up stronger in 2025, finishing the year in Double A with a .315/.401/.429 composite across three levels and 70 steals in 81 attempts. He has more bat speed and pure strength than the statline implies, lacking loft to hit many homers — a small adjustment he could make in the future. A four-tool player projecting to hit, play plus defense in center, and add base value. Similar to Jett Williams but with less power. Even at 8-10 homers a year he's a regular in center, with star potential if he lifts the ball more.",
  "Cooper Pratt": "A 70 defender at shortstop with excellent contact skills who needs to grow into more power to be more than a soft regular. He worked the count well in Double A — 12.7% walk rate, 15.2% strikeout rate, both well above medians — though he showed weaknesses against offspeed stuff for the first time. His good swing had been producing line drives, but his BABIP dropped from .361 in Low A to .267 last year, much of which is a contact quality issue. If he can hit the ball harder more consistently, he'll be an above-average regular at shortstop because of all his other skills, even maxing at 10-12 homers a year.",
  "Seth Hernandez": "Law has Hernandez lower than the rest of the industry primarily because of his category: high school pitcher, the first one selected in the 2025 draft. He's been up to 100 mph and more typically sits 94-97, with a plus changeup (60 grade), above-average curveball and a spinner slider that needs consistency and work on the shape. The changeup has extended tumbling action that should carve up Low-A hitters. His four-seamer is very straight and some head-snap in the delivery often portends command issues. He does generate most velocity from his lower half with a huge stride — once his arm catches up, both breaking pitches should improve. No. 1 starter upside if he throws strikes, stays healthy and tightens the slider. Law delivers a comprehensive history lesson on why high school first-round pitchers are the riskiest demographic in the draft.",
};


const POLL_MS = 30_000;

const SCORING_SYSTEM = `UDICFBL Head-to-Head Scoring — 21 categories, 3 games per weekly matchup:
Game 1 (Hitting): R, H, D+T (doubles+triples), HR, RBI, SB, BA
Game 2 (Pitching): W, L (lower=better), S, IP, WHIP (lower=better), K, ERA (lower=better)
Game 3 (Mixed): BPA (batting power avg), BB (batter walks), SO (batter strikeouts, lower=better), Holds, K/9, APP (pitcher appearances), E (errors, lower=better)
Roster positions: C, 1B, 2B, 3B, SS, CO (corner: 1B/3B), MI (middle: 2B/SS), 4×OF, 3×UT, 5×SP, 2×P, 2×RP = 23 players
Budget: $26M auction cap. Keepers reduce available budget.
Strategy note: BPA, BB, K/9, and holds are categories many teams ignore — targeting these creates value.`;

const ROSTER_TEMPLATE = ["C","1B","2B","3B","SS","CO","MI","OF","OF","OF","OF","UT","UT","UT","SP","SP","SP","SP","SP","P","P","RP","RP"];

const NL_TEAMS = new Set(["ARI","ATL","CHC","CIN","COL","LAD","MIA","MIL","NYM","PHI","PIT","SF","STL","WAS","SD"]);

// Combined prospect list from Keith Law (Athletic), Kiley McDaniel (ESPN), and combined CSV
// law=rank, espn=rank, csv=rank, 0 = not on that list
const PROSPECTS = [
  {name:"Konnor Griffin",pos:"SS/OF",org:"PIT",law:1,espn:1,bp:1,taken:true,takenBy:"T11",bpd:1},
  {name:"Kevin McGonigle",pos:"SS",org:"DET",law:2,espn:2,bp:2,bpd:2},
  {name:"Jesus Made",pos:"SS",org:"MIL",law:3,espn:3,bp:3,taken:true,takenBy:"T12",bpd:3},
  {name:"Colt Emerson",pos:"SS",org:"SEA",law:4,espn:6,bp:15,bpd:15},
  {name:"Max Clark",pos:"OF",org:"DET",law:5,espn:8,bp:6,bpd:12},
  {name:"Aidan Miller",pos:"SS",org:"PHI",law:6,espn:10,bp:13,bpd:16,taken:true,takenBy:"T1"},
  {name:"JJ Wetherholt",pos:"SS",org:"STL",law:7,espn:7,bp:8,taken:true,takenBy:"T15",bpd:6},
  {name:"Samuel Basallo",pos:"C/1B",org:"BAL",law:8,espn:4,bp:9,bpd:9},
  {name:"Eduardo Quintero",pos:"OF",org:"LAD",law:9,espn:27,bp:27,taken:true,takenBy:"T14",bpd:20},
  {name:"Carter Jensen",pos:"C",org:"KC",law:10,espn:25,bp:44,bpd:40},
  {name:"Walker Jenkins",pos:"OF",org:"MIN",law:11,espn:9,bp:19,bpd:13},
  {name:"Franklin Arias",pos:"SS",org:"BOS",law:12,espn:36,bp:25,bpd:63},
  {name:"Leo De Vries",pos:"SS",org:"ATH",law:13,espn:11,bp:5,bpd:5},
  {name:"Bubba Chandler",pos:"RHP",org:"PIT",law:14,espn:12,bp:12,taken:true,takenBy:"T10",bpd:10},
  {name:"Nolan McLean",pos:"RHP",org:"NYM",law:15,espn:13,bp:4,bpd:4,taken:true,takenBy:"T14"},
  {name:"Sebastian Walcott",pos:"SS",org:"TEX",law:16,espn:5,bp:11,bpd:8},
  {name:"Bryce Rainer",pos:"SS",org:"DET",law:17,espn:35,bp:36,bpd:43},
  {name:"Carson Benge",pos:"OF",org:"NYM",law:18,espn:15,bp:10,taken:true,takenBy:"T11",bpd:25},
  {name:"Sal Stewart",pos:"3B",org:"CIN",law:19,espn:17,bp:46,bpd:17},
  {name:"Josue De Paula",pos:"OF",org:"LAD",law:20,espn:21,bp:14,bpd:19},
  {name:"Ryan Sloan",pos:"RHP",org:"SEA",law:21,espn:24,bp:32,bpd:66},
  {name:"Andrew Painter",pos:"RHP",org:"PHI",law:22,espn:51,bp:51,bpd:23,taken:true,takenBy:"T1"},
  {name:"Bryce Eldridge",pos:"1B",org:"SF",law:23,espn:59,bp:33,taken:true,takenBy:"T11",bpd:14},
  {name:"George Lombard Jr.",pos:"SS",org:"NYY",law:24,espn:20,bp:42,bpd:59},
  {name:"Trey Yesavage",pos:"RHP",org:"TOR",law:25,espn:14,bp:7,bpd:41},
  {name:"Liam Doyle",pos:"LHP",org:"STL",law:26,espn:50,bp:31,bpd:69},
  {name:"Luis Pena",pos:"SS/2B",org:"MIL",law:27,espn:26,bp:30,bpd:11},
  {name:"Kade Anderson",pos:"LHP",org:"SEA",law:28,espn:16,bp:28,bpd:58},
  {name:"Rainiel Rodriguez",pos:"C",org:"STL",law:29,espn:19,bp:16,bpd:46},
  {name:"Braden Montgomery",pos:"OF",org:"CHW",law:30,espn:0,bp:0,bpd:75},
  {name:"Angel Genao",pos:"SS",org:"CLE",law:31,espn:80,bp:55,bpd:90},
  {name:"Aiva Arquette",pos:"SS",org:"MIA",law:32,espn:0,bp:50,bpd:67},
  {name:"Thomas White",pos:"LHP",org:"MIA",law:33,espn:18,bp:29,taken:true,takenBy:"T15",bpd:31},
  {name:"Ryan Waldschmidt",pos:"OF",org:"ARI",law:34,espn:63,bp:39,taken:true,takenBy:"T12",bpd:32},
  {name:"Cam Caminiti",pos:"LHP",org:"ATL",law:35,espn:53,bp:0,taken:true,takenBy:"T12",bpd:150},
  {name:"Zyhir Hope",pos:"OF",org:"LAD",law:36,espn:40,bp:18,bpd:21},
  {name:"Gage Jump",pos:"LHP",org:"ATH",law:37,espn:42,bp:37,bpd:50},
  {name:"Josuar Gonzalez",pos:"SS",org:"SF",law:38,espn:30,bp:20,bpd:36,taken:true,takenBy:"T1"},
  {name:"Ethan Holliday",pos:"SS",org:"COL",law:39,espn:66,bp:0,bpd:53},
  {name:"Payton Tolle",pos:"LHP",org:"BOS",law:40,espn:22,bp:22,bpd:22},
  {name:"Kevin Alcantara",pos:"OF",org:"CHC",law:41,espn:0,bp:0,taken:true,takenBy:"T10",bpd:103},
  {name:"Edward Florentino",pos:"OF",org:"PIT",law:42,espn:78,bp:21,bpd:18},
  {name:"Jamie Arnold",pos:"LHP",org:"ATH",law:43,espn:60,bp:58,bpd:105},
  {name:"Caleb Bonemer",pos:"SS/3B",org:"CHW",law:44,espn:34,bp:26,bpd:38},
  {name:"Jett Williams",pos:"SS",org:"MIL",law:45,espn:32,bp:41,taken:true,takenBy:"T12",bpd:24},
  {name:"Charlie Condon",pos:"OF",org:"COL",law:46,espn:0,bp:0,taken:true,takenBy:"T12",bpd:65},
  {name:"Moises Ballesteros",pos:"C/1B",org:"CHC",law:47,espn:51,bp:80,taken:true,takenBy:"T14",bpd:55},
  {name:"Justin Crawford",pos:"OF",org:"PHI",law:48,espn:69,bp:98,taken:true,takenBy:"T15",bpd:77},
  {name:"Michael Arroyo",pos:"2B/SS",org:"SEA",law:49,espn:62,bp:35,bpd:45},
  {name:"Travis Bazzana",pos:"2B",org:"CLE",law:50,espn:23,bp:24,bpd:28},
  {name:"Mike Sirota",pos:"OF",org:"LAD",law:51,espn:55,bp:34,bpd:49},
  {name:"Joe Mack",pos:"C",org:"MIA",law:52,espn:61,bp:92,bpd:0},
  {name:"Eli Willits",pos:"SS",org:"WAS",law:53,espn:41,bp:17,bpd:44},
  {name:"Carson Williams",pos:"SS",org:"TB",law:54,espn:39,bp:45,bpd:60},
  {name:"River Ryan",pos:"RHP",org:"LAD",law:55,espn:0,bp:0,taken:true,takenBy:"T10",bpd:169},
  {name:"Blake Mitchell",pos:"C",org:"KC",law:56,espn:0,bp:143,bpd:0},
  {name:"Emmanuel Rodriguez",pos:"OF",org:"MIN",law:57,espn:97,bp:48,bpd:37},
  {name:"Hagen Smith",pos:"LHP",org:"CHW",law:58,espn:0,bp:101,bpd:147},
  {name:"Josue Briceno",pos:"1B/C",org:"DET",law:59,espn:44,bp:53,bpd:34},
  {name:"JoJo Parker",pos:"SS",org:"TOR",law:60,espn:52,bp:49,bpd:47},
  {name:"Kendry Chourio",pos:"RHP",org:"KC",law:61,espn:0,bp:124,bpd:159},
  {name:"Kyson Witherspoon",pos:"RHP",org:"BOS",law:62,espn:67,bp:74,bpd:126},
  {name:"Robby Snelling",pos:"LHP",org:"MIA",law:63,espn:47,bp:57,bpd:84,taken:true,takenBy:"T1"},
  {name:"Connelly Early",pos:"LHP",org:"BOS",law:64,espn:48,bp:43,bpd:64},
  {name:"Emil Morales",pos:"SS",org:"LAD",law:65,espn:65,bp:56,bpd:109},
  {name:"Billy Carlson",pos:"SS",org:"CHW",law:66,espn:100,bp:93,bpd:156},
  {name:"Theo Gillen",pos:"OF",org:"TB",law:67,espn:92,bp:81,bpd:74},
  {name:"Tyson Lewis",pos:"SS",org:"CIN",law:68,espn:0,bp:66,bpd:68},
  {name:"Gavin Kilen",pos:"SS/2B",org:"SF",law:69,espn:0,bp:0,bpd:0},
  {name:"Ethan Salas",pos:"C",org:"SD",law:70,espn:0,bp:110,bpd:144},
  {name:"Lazaro Montes",pos:"OF",org:"SEA",law:71,espn:0,bp:97,bpd:39},
  {name:"Jonah Tong",pos:"RHP",org:"NYM",law:72,espn:31,bp:23,bpd:33,taken:true,takenBy:"T11"},
  {name:"Wehiwa Aloy",pos:"SS",org:"BAL",law:73,espn:0,bp:0,bpd:173},
  {name:"Jeferson Quero",pos:"C",org:"MIL",law:74,espn:75,bp:0,bpd:193},
  {name:"Brandon Sproat",pos:"RHP",org:"MIL",law:75,espn:73,bp:76,taken:true,takenBy:"T6",bpd:88},
  {name:"Gavin Fien",pos:"3B",org:"WAS",law:76,espn:0,bp:59,bpd:91},
  {name:"Felnin Celesten",pos:"SS",org:"SEA",law:77,espn:0,bp:105,bpd:110},
  {name:"Nate George",pos:"OF",org:"BAL",law:78,espn:0,bp:64,bpd:54},
  {name:"Jefferson Rojas",pos:"SS",org:"CHC",law:79,espn:0,bp:107,bpd:113},
  {name:"Alfredo Duno",pos:"C",org:"CIN",law:80,espn:29,bp:63,bpd:92},
  {name:"Chase DeLauter",pos:"OF",org:"CLE",law:81,espn:43,bp:94,bpd:42},
  {name:"Kaelen Culpepper",pos:"SS",org:"MIN",law:82,espn:79,bp:71,bpd:72},
  {name:"Brody Hopkins",pos:"RHP",org:"TB",law:83,espn:86,bp:72,bpd:70},
  {name:"Jaxon Wiggins",pos:"RHP",org:"CHC",law:84,espn:83,bp:67,bpd:95},
  {name:"Jhonny Level",pos:"SS",org:"SF",law:85,espn:84,bp:69,bpd:186},
  {name:"Johnny King",pos:"LHP",org:"TOR",law:86,espn:85,bp:0,bpd:195},
  {name:"Arjun Nimmala",pos:"SS",org:"TOR",law:87,espn:76,bp:87,bpd:48},
  {name:"JR Ritchie",pos:"RHP",org:"ATL",law:88,espn:89,bp:0,bpd:157},
  {name:"Ben Hess",pos:"RHP",org:"NYY",law:89,espn:0,bp:89,bpd:0},
  {name:"Travis Sykora",pos:"RHP",org:"WAS",law:90,espn:58,bp:90,taken:true,takenBy:"T14",bpd:153},
  {name:"Owen Caissie",pos:"OF",org:"MIA",law:91,espn:77,bp:91,taken:true,takenBy:"T10",bpd:35},
  {name:"Charlee Soto",pos:"RHP",org:"MIN",law:94,espn:0,bp:0,bpd:0},
  {name:"Jurrangelo Cijntje",pos:"RHP",org:"SEA",law:95,espn:0,bp:52,bpd:191},
  {name:"Noah Schultz",pos:"LHP",org:"CHW",law:96,espn:0,bp:100,bpd:111},
  {name:"Leonardo Bernal",pos:"C",org:"STL",law:98,espn:0,bp:0,bpd:170},
  {name:"Caden Scarborough",pos:"RHP",org:"TEX",law:99,espn:0,bp:0,bpd:0},
  {name:"Tommy Troy",pos:"2B/SS",org:"ARI",law:0,espn:0,bp:102,bpd:87},
  {name:"Alex Freeland",pos:"SS",org:"LAD",law:0,espn:87,bp:103,bpd:81},
  {name:"Ryan Clifford",pos:"OF",org:"NYM",law:0,espn:86,bp:106,taken:true,takenBy:"T11",bpd:56},
  {name:"Dax Kilby",pos:"SS",org:"NYY",law:0,espn:0,bp:113,bpd:85},
  {name:"Elian Pena",pos:"SS",org:"NYM",law:0,espn:0,bp:115,bpd:128},
  {name:"Steele Hall",pos:"SS",org:"CIN",law:0,espn:0,bp:126,bpd:99},
  {name:"Jackson Ferris",pos:"LHP",org:"LAD",law:0,espn:0,bp:128,bpd:0},
  {name:"Termarr Johnson",pos:"2B",org:"PIT",law:0,espn:0,bp:129,bpd:0},
  {name:"James Tibbs III",pos:"OF",org:"LAD",law:0,espn:131,bp:131,bpd:0},
  {name:"Jacob Reimer",pos:"3B",org:"NYM",law:0,espn:70,bp:138,bpd:83},
  {name:"Quinn Mathews",pos:"LHP",org:"STL",law:0,espn:150,bp:150,taken:true,takenBy:"T14",bpd:194},
  {name:"Andrew Fischer",pos:"3B",org:"MIL",law:0,espn:75,bp:155,bpd:140},
  {name:"Gabriel Rincones Jr.",pos:"OF",org:"PHI",law:0,espn:0,bp:168,bpd:0},
  {name:"Gage Wood",pos:"RHP",org:"PHI",law:0,espn:77,bp:169,bpd:79},
  {name:"Esmerlyn Valdez",pos:"OF",org:"PIT",law:0,espn:0,bp:175,bpd:134},
  {name:"Tink Hence",pos:"RHP",org:"STL",law:0,espn:179,bp:179,bpd:178},
  {name:"Hunter Barco",pos:"LHP",org:"PIT",law:0,espn:0,bp:181,bpd:0},
  {name:"Owen Murphy",pos:"RHP",org:"ATL",law:0,espn:192,bp:192,bpd:167},
  {name:"Brandon Clarke",pos:"LHP",org:"STL",law:0,espn:0,bp:193,bpd:0},
  {name:"Pedro Ramirez",pos:"3B",org:"CHC",law:0,espn:0,bp:198,bpd:0},
  {name:"Cam Cannarella",pos:"OF",org:"MIA",law:0,espn:0,bp:200,bpd:0},
  {name:"Cam Collier",pos:"1B/3B",org:"CIN",law:0,espn:0,bp:187,bpd:131},
  {name:"Luis Lara",pos:"OF",org:"MIL",law:0,espn:165,bp:165,bpd:0},
  {name:"Didier Fuentes",pos:"RHP",org:"ATL",law:88,espn:88,bp:0,bpd:106},
  {name:"Bishop Letson",pos:"RHP",org:"MIL",law:91,espn:0,bp:0,bpd:175},
  {name:"Joshua Baez",pos:"OF",org:"STL",law:93,espn:93,bp:84,bpd:52},
  {name:"Logan Henderson",pos:"RHP",org:"MIL",law:64,espn:64,bp:0,bpd:100,taken:true,takenBy:"T14"},
  {name:"Jarlin Susana",pos:"RHP",org:"WAS",law:74,espn:47,bp:47,taken:true,takenBy:"T11",bpd:93},
  {name:"Cooper Pratt",pos:"SS",org:"MIL",law:70,espn:70,bp:99,bpd:80},
  {name:"Ralphy Velazquez",pos:"1B",org:"CLE",law:33,espn:0,bp:0,bpd:71},
  {name:"AJ Ewing",pos:"OF",org:"NYM",law:28,espn:28,bp:38,bpd:78},


  {name:"Jordan Lawlar",pos:"2B",org:"ARI",law:0,espn:0,bp:0,bpd:27,taken:true,takenBy:"T15"},
  {name:"Marcelo Mayer",pos:"3B",org:"BOS",law:0,espn:0,bp:0,bpd:29},
  {name:"Dylan Beavers",pos:"OF",org:"BAL",law:0,espn:0,bp:0,bpd:30},
  {name:"Luis Morales",pos:"RHP",org:"ATH",law:0,espn:0,bp:0,bpd:51},
  {name:"Troy Melton",pos:"RHP",org:"DET",law:0,espn:0,bp:0,bpd:57},
  {name:"Jonny Farmelo",pos:"OF",org:"SEA",law:0,espn:0,bp:0,bpd:61},
  {name:"C.J. Kayfus",pos:"OF",org:"CLE",law:0,espn:0,bp:0,bpd:62},
  {name:"Munetaka Murakami",pos:"3B",org:"-",law:0,espn:0,bp:0,bpd:73},
  {name:"Kazuma Okamoto",pos:"3B",org:"-",law:0,espn:0,bp:0,bpd:76},
  {name:"Slade Caldwell",pos:"OF",org:"ARI",law:0,espn:0,bp:0,bpd:82},
  {name:"Seth Hernandez",pos:"RHP",org:"PIT",law:0,espn:0,bp:0,bpd:86},
  {name:"Grant Taylor",pos:"RHP",org:"CHW",law:0,espn:0,bp:0,bpd:89},
  {name:"Kayson Cunningham",pos:"SS",org:"ARI",law:0,espn:0,bp:0,bpd:94},
  {name:"Colby Thomas",pos:"OF",org:"ATH",law:0,espn:0,bp:0,bpd:96},
  {name:"Spencer Jones",pos:"OF",org:"NYY",law:0,espn:0,bp:0,bpd:97},
  {name:"Jacob Melton",pos:"OF",org:"HOU",law:0,espn:0,bp:0,bpd:98},
  {name:"Jonathon Long",pos:"1B",org:"CHC",law:0,espn:0,bp:0,bpd:101},
  {name:"Aroon Escobar",pos:"2B",org:"PHI",law:0,espn:0,bp:0,bpd:102},
  {name:"Carlos Lagrange",pos:"RHP",org:"NYY",law:0,espn:0,bp:0,bpd:104},
  {name:"Luis Perales",pos:"RHP",org:"BOS",law:0,espn:0,bp:0,bpd:107},
  {name:"Juan Sanchez",pos:"3B",org:"TOR",law:0,espn:0,bp:0,bpd:108},
  {name:"Ethan Conrad",pos:"OF",org:"CHC",law:0,espn:0,bp:0,bpd:112},
  {name:"Harry Ford",pos:"C",org:"SEA",law:0,espn:0,bp:0,bpd:114},
  {name:"Demetrio Crisantes",pos:"2B",org:"ARI",law:0,espn:0,bp:0,bpd:115},
  {name:"Xavier Isaac",pos:"1B",org:"TB",law:0,espn:0,bp:0,bpd:116},
  {name:"Christian Scott",pos:"RHP",org:"NYM",law:0,espn:0,bp:0,bpd:117,taken:true,takenBy:"T1"},
  {name:"Brock Wilken",pos:"3B",org:"MIL",law:0,espn:0,bp:0,bpd:118},
  {name:"Parker Messick",pos:"LHP",org:"CLE",law:0,espn:0,bp:0,bpd:119},
  {name:"Alejandro Rosario",pos:"RHP",org:"TEX",law:0,espn:0,bp:0,bpd:120},
  {name:"Jhostynxon Garcia",pos:"OF",org:"BOS",law:0,espn:0,bp:0,bpd:121},
  {name:"Khal Stephen",pos:"RHP",org:"CLE",law:0,espn:0,bp:0,bpd:122},
  {name:"Ricky Tiedemann",pos:"LHP",org:"TOR",law:0,espn:0,bp:0,bpd:123},
  {name:"Eduardo Tait",pos:"C",org:"MIN",law:0,espn:0,bp:0,bpd:124},
  {name:"Tyler Bremner",pos:"RHP",org:"LAA",law:0,espn:0,bp:0,bpd:125},
  {name:"Luke Adams",pos:"1B",org:"MIL",law:0,espn:0,bp:0,bpd:127},
  {name:"Trey Gibson",pos:"RHP",org:"BAL",law:0,espn:0,bp:0,bpd:129},
  {name:"Ike Irish",pos:"1B",org:"BAL",law:0,espn:0,bp:0,bpd:130},
  {name:"Elmer Rodriguez-Cruz",pos:"RHP",org:"NYY",law:0,espn:0,bp:0,bpd:132},
  {name:"Tatsuya Imai",pos:"RHP",org:"-",law:0,espn:0,bp:0,bpd:133},
  {name:"Kemp Alderman",pos:"OF",org:"MIA",law:0,espn:0,bp:0,bpd:135},
  {name:"Enrique Bradfield Jr.",pos:"OF",org:"BAL",law:0,espn:0,bp:0,bpd:136},
  {name:"Cole Carrigg",pos:"OF",org:"COL",law:0,espn:0,bp:0,bpd:137,taken:true,takenBy:"T15"},
  {name:"Aron Estrada",pos:"2B",org:"BAL",law:0,espn:0,bp:0,bpd:138},
  {name:"Sam Antonacci",pos:"2B",org:"CHW",law:0,espn:0,bp:0,bpd:139},
  {name:"Yairo Padilla",pos:"SS",org:"STL",law:0,espn:0,bp:0,bpd:141},
  {name:"Kevin Alvarez",pos:"OF",org:"HOU",law:0,espn:0,bp:0,bpd:142},
  {name:"George Klassen",pos:"RHP",org:"LAA",law:0,espn:0,bp:0,bpd:143},
  {name:"Esteban Mejia",pos:"RHP",org:"BAL",law:0,espn:0,bp:0,bpd:145},
  {name:"Brailer Guerrero",pos:"OF",org:"TB",law:0,espn:0,bp:0,bpd:146},
  {name:"Xavier Neyens",pos:"3B",org:"HOU",law:0,espn:0,bp:0,bpd:148},
  {name:"Rhett Lowder",pos:"RHP",org:"CIN",law:0,espn:0,bp:0,bpd:149,taken:true,takenBy:"T10"},
  {name:"Jace LaViolette",pos:"OF",org:"CLE",law:0,espn:0,bp:0,bpd:151},
  {name:"JD Dix",pos:"2B",org:"ARI",law:0,espn:0,bp:0,bpd:152},
  {name:"Roldy Brito",pos:"OF",org:"COL",law:0,espn:0,bp:0,bpd:154},
  {name:"LuJames Groover",pos:"3B",org:"ARI",law:0,espn:0,bp:0,bpd:155},
  {name:"T.J. Nichols",pos:"RHP",org:"TB",law:0,espn:0,bp:0,bpd:158},
  {name:"Daniel Pierce",pos:"SS",org:"TB",law:0,espn:0,bp:0,bpd:160},
  {name:"Gabriel Gonzalez",pos:"OF",org:"MIN",law:0,espn:0,bp:0,bpd:161},
  {name:"Zach Cole",pos:"OF",org:"HOU",law:0,espn:0,bp:0,bpd:162},
  {name:"Robert Gasser",pos:"LHP",org:"MIL",law:0,espn:0,bp:0,bpd:163,taken:true,takenBy:"T1"},
  {name:"Slater de Brun",pos:"OF",org:"BAL",law:0,espn:0,bp:0,bpd:164},
  {name:"Abimelec Ortiz",pos:"1B",org:"TEX",law:0,espn:0,bp:0,bpd:165},
  {name:"Max Anderson",pos:"2B",org:"DET",law:0,espn:0,bp:0,bpd:166},
  {name:"Henry Bolte",pos:"OF",org:"ATH",law:0,espn:0,bp:0,bpd:168},
  {name:"Devin Taylor",pos:"OF",org:"ATH",law:0,espn:0,bp:0,bpd:171},
  {name:"Ty Johnson",pos:"RHP",org:"TB",law:0,espn:0,bp:0,bpd:172},
  {name:"Brice Matthews",pos:"2B",org:"HOU",law:0,espn:0,bp:0,bpd:174},
  {name:"Gunnar Hoglund",pos:"RHP",org:"ATH",law:0,espn:0,bp:0,bpd:176},
  {name:"Luke Dickerson",pos:"SS",org:"WAS",law:0,espn:0,bp:0,bpd:177},
  {name:"Zac Veen",pos:"OF",org:"COL",law:0,espn:0,bp:0,bpd:179,taken:true,takenBy:"T1"},
  {name:"Brendan Summerhill",pos:"OF",org:"TB",law:0,espn:0,bp:0,bpd:180},
  {name:"Braylon Payne",pos:"OF",org:"MIL",law:0,espn:0,bp:0,bpd:181},
  {name:"Mick Abel",pos:"RHP",org:"MIN",law:0,espn:0,bp:0,bpd:182},
  {name:"Blaze Jordan",pos:"1B",org:"STL",law:0,espn:0,bp:0,bpd:183},
  {name:"Winston Santos",pos:"RHP",org:"TEX",law:0,espn:0,bp:0,bpd:184},
  {name:"Kala'i Rosario",pos:"OF",org:"MIN",law:0,espn:0,bp:0,bpd:185},
  {name:"Tanner McDougal",pos:"RHP",org:"CHW",law:0,espn:0,bp:0,bpd:187},
  {name:"Kyle DeBarge",pos:"2B",org:"MIN",law:0,espn:0,bp:0,bpd:188},
  {name:"Bo Davidson",pos:"OF",org:"SF",law:0,espn:0,bp:0,bpd:189},
  {name:"Juneiker Caceres",pos:"OF",org:"CLE",law:0,espn:0,bp:0,bpd:190},
  {name:"Josh Hammond",pos:"SS",org:"KC",law:0,espn:0,bp:0,bpd:192},
  {name:"Dasan Hill",pos:"LHP",org:"MIN",law:0,espn:0,bp:0,bpd:196},
  {name:"Santiago Suarez",pos:"RHP",org:"TB",law:0,espn:0,bp:0,bpd:197},
  {name:"Eric Bitonti",pos:"1B",org:"MIL",law:0,espn:0,bp:0,bpd:198},
  {name:"Kane Kepley",pos:"OF",org:"CHC",law:0,espn:0,bp:0,bpd:199},
  {name:"Charles Davalan",pos:"OF",org:"LAD",law:0,espn:0,bp:0,bpd:200},
  // T1 new prospects,
  // T6 new prospects
  {name:"Kevin Parada",pos:"C",org:"NYM",law:0,espn:0,bp:0,bpd:0,taken:true,takenBy:"T6"},
  {name:"Jacob Berry",pos:"OF",org:"MIA",law:0,espn:0,bp:0,bpd:0,taken:true,takenBy:"T6"},
  {name:"Rece Hinds",pos:"OF",org:"CIN",law:0,espn:0,bp:0,bpd:0,taken:true,takenBy:"T6"},
  {name:"Tyler Black",pos:"1B",org:"MIL",law:0,espn:0,bp:0,bpd:0,taken:true,takenBy:"T6"},
  // T10 new prospect,
  // T11 new prospect
  {name:"Druw Jones",pos:"OF",org:"ARI",law:0,espn:0,bp:0,bpd:0,taken:true,takenBy:"T11"},
].filter((p,i,arr) => arr.findIndex(x=>x.name===p.name)===i); // dedupe


const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500&display=swap');`;

const DEFAULT_URL = `https://docs.google.com/spreadsheets/d/${DEFAULT_SHEET_ID}/edit?gid=${DEFAULT_GID}`;

function parseSheetUrl(url) {
  try {
    // Extract sheet ID — between /d/ and next /
    const idMatch = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (!idMatch) return null;
    const sheetId = idMatch[1];
    // Extract GID — from gid= param or #gid= hash
    const gidMatch = url.match(/[?&#]gid=(\d+)/);
    const gid = gidMatch ? gidMatch[1] : "0";
    return { sheetId, gid };
  } catch {
    return null;
  }
}

// CSV Parsing
function parseCSV(text) {
  return text.split("\n").map(line => {
    const cols = []; let cur = "", inQ = false;
    for (const ch of line) {
      if (ch === '"') inQ = !inQ;
      else if (ch === "," && !inQ) { cols.push(cur.trim()); cur = ""; }
      else cur += ch;
    }
    cols.push(cur.trim());
    return cols;
  });
}

function isNewlyDrafted(name) {
  if (!name || name.length < 2) return false;
  const letters = name.replace(/[^a-zA-Z]/g, "");
  return letters.length > 0 && letters === letters.toUpperCase();
}

function extractTeams(rows) {
  const COL_STARTS = [0, 6, 12, 18];
  const BLOCKS = [
    { nameRow: 0, start: 2, end: 26 },
    { nameRow: 30, start: 32, end: 56 },
  ];
  const teams = [];
  for (const { nameRow, start, end } of BLOCKS) {
    for (const c of COL_STARTS) {
      const r0 = rows[nameRow];
      if (!r0?.[c]) continue;
      const teamName = r0[c].replace(/\s+[NB]$/, "").trim();
      if (!teamName) continue;
      const players = [];
      for (let r = start; r < end && r < rows.length; r++) {
        const row = rows[r];
        const pos = row?.[c]?.trim() ?? "";
        const name = row?.[c + 1]?.trim() ?? "";
        const mlb = row?.[c + 2]?.trim() ?? "";
        const sal = row?.[c + 3]?.trim() ?? "";
        if (!name || !pos || pos === "POS") continue;
        if (["Total", "Salary", "Position", "Maximum"].some(k => pos.includes(k) || name.includes(k))) continue;
        players.push({ pos, name, mlb, salary: parseFloat(sal.replace(/[$,]/g, "")) || 0, isKeeper: !isNewlyDrafted(name), team: teamName });
      }
      if (players.length > 0) teams.push({ name: teamName, players });
    }
  }
  return teams;
}

// Styles
const S = {
  app: { background: "#0a1628", minHeight: "100vh", color: "#e2e8f0", fontFamily: "'Inter', sans-serif" },
  header: { background: "linear-gradient(135deg, #0f2040 0%, #0a1628 100%)", borderBottom: "2px solid #f0b429", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 },
  headerTitle: { fontFamily: "'Oswald', sans-serif", fontSize: 22, fontWeight: 700, color: "#f0b429", letterSpacing: 2, margin: 0 },
  headerSub: { fontSize: 11, color: "#64748b", letterSpacing: 1, fontFamily: "'IBM Plex Mono', monospace" },
  statusBar: { display: "flex", alignItems: "center", gap: 12, fontSize: 11, fontFamily: "'IBM Plex Mono', monospace" },
  statusDot: (ok) => ({ width: 7, height: 7, borderRadius: "50%", background: ok ? "#22c55e" : "#ef4444", display: "inline-block", marginRight: 4, animation: ok ? "pulse 2s infinite" : "none" }),
  tabs: { display: "flex", gap: 2, padding: "10px 16px 0", background: "#0a1628", borderBottom: "1px solid #1e3a5f" },
  tab: (active) => ({ padding: "8px 18px", cursor: "pointer", fontFamily: "'Oswald', sans-serif", fontSize: 13, letterSpacing: 1, fontWeight: active ? 600 : 400, color: active ? "#f0b429" : "#64748b", borderBottom: active ? "2px solid #f0b429" : "2px solid transparent", background: "none", border: "none", outline: "none", transition: "color 0.2s" }),
  body: { padding: "16px 16px" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 },
  card: (highlight) => ({ background: highlight ? "#0d2347" : "#111e35", border: `1px solid ${highlight ? "#3b82f6" : "#1e3a5f"}`, borderRadius: 6, overflow: "hidden" }),
  cardHeader: (highlight) => ({ padding: "8px 12px", background: highlight ? "#1a3a6e" : "#162040", borderBottom: `1px solid ${highlight ? "#3b82f6" : "#1e3a5f"}`, display: "flex", justifyContent: "space-between", alignItems: "center" }),
  cardTitle: (highlight) => ({ fontFamily: "'Oswald', sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: 1, color: highlight ? "#60a5fa" : "#94a3b8" }),
  playerRow: (isKeeper) => ({ display: "flex", alignItems: "center", padding: "4px 10px", borderBottom: "1px solid #0f1f38", gap: 6, fontSize: 12 }),
  posTag: (pos) => {
    const colors = { C:"#8b5cf6", "1B":"#3b82f6", "2B":"#06b6d4", "3B":"#f59e0b", SS:"#10b981", CO:"#f97316", MI:"#14b8a6", OF:"#22c55e", UT:"#6366f1", SP:"#ef4444", P:"#f43f5e", RP:"#ec4899" };
    return { minWidth: 28, textAlign: "center", padding: "1px 4px", borderRadius: 3, fontSize: 10, fontWeight: 600, fontFamily: "'Oswald', sans-serif", background: (colors[pos] || "#64748b") + "33", color: colors[pos] || "#94a3b8", border: `1px solid ${(colors[pos] || "#64748b")}55` };
  },
  playerName: (isKeeper, isDraftedToday) => ({ flex: 1, fontSize: 12, color: isDraftedToday ? "#f0b429" : isKeeper ? "#94a3b8" : "#e2e8f0", fontWeight: isDraftedToday ? 600 : 400 }),
  salary: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#475569" },
  mlbTeam: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#334155", minWidth: 28 },
  input: { background: "#0f2040", border: "1px solid #1e3a5f", borderRadius: 4, color: "#e2e8f0", padding: "7px 10px", fontSize: 13, outline: "none", fontFamily: "'Inter', sans-serif" },
  button: (variant) => ({
    padding: "7px 14px", borderRadius: 4, cursor: "pointer", fontSize: 12, fontFamily: "'Oswald', sans-serif", letterSpacing: 1, fontWeight: 600, border: "none", outline: "none",
    background: variant === "gold" ? "#f0b429" : variant === "red" ? "#dc2626" : variant === "ghost" ? "transparent" : "#1e3a5f",
    color: variant === "gold" ? "#0a1628" : variant === "ghost" ? "#64748b" : "#e2e8f0",
    transition: "opacity 0.2s",
  }),
  section: { marginBottom: 16 },
  label: { fontSize: 11, fontFamily: "'Oswald', sans-serif", letterSpacing: 1, color: "#64748b", display: "block", marginBottom: 4 },
  statBox: { background: "#111e35", border: "1px solid #1e3a5f", borderRadius: 6, padding: "10px 14px", textAlign: "center" },
  statNum: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 22, fontWeight: 500, color: "#f0b429" },
  statLabel: { fontSize: 11, color: "#64748b", fontFamily: "'Oswald', sans-serif", letterSpacing: 1 },
  chatBubble: (role) => ({ maxWidth: "85%", alignSelf: role === "user" ? "flex-end" : "flex-start", background: role === "user" ? "#1e3a5f" : "#111e35", border: `1px solid ${role === "user" ? "#3b82f6" : "#1e3a5f"}`, borderRadius: 8, padding: "10px 14px", fontSize: 13, lineHeight: 1.6 }),
  scrollBox: { overflowY: "auto", maxHeight: 340, display: "flex", flexDirection: "column", gap: 8, padding: "10px 0" },
};

export default function DraftApp() {
  const [sheetId, setSheetId] = useState(DEFAULT_SHEET_ID);
  const [gid, setGid] = useState(DEFAULT_GID);
  const [pendingUrl, setPendingUrl] = useState(DEFAULT_URL);
  const [urlError, setUrlError] = useState(null);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("board");
  const [watchlist, setWatchlist] = useState([]);
  const [watchName, setWatchName] = useState("");
  const [watchPos, setWatchPos] = useState("OF");
  const [watchNotes, setWatchNotes] = useState("");
  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [countdown, setCountdown] = useState(POLL_MS / 1000);
  const [posFilter, setPosFilter] = useState("ALL");
  const [showSettings, setShowSettings] = useState(false);
  const [extraContext, setExtraContext] = useState("");
  const [minorsClaimed, setMinorsClaimed] = useState({});
  const [minorsFilter, setMinorsFilter] = useState("NL");
  const [minorsPosFilter, setMinorsPosFilter] = useState("ALL");
  const [minorsSearch, setMinorsSearch] = useState("");
  const [scoutModal, setScoutModal] = useState(null); // {name, source, text}
  const [mlPosFilter, setMlPosFilter] = useState("ALL");
  const [mlShowProspectsOnly, setMlShowProspectsOnly] = useState(false);
  const [mlSearch, setMlSearch] = useState("");
  const [mlHideTaken, setMlHideTaken] = useState(false);
  const [mlProjections, setMlProjections] = useState({});
  const [mlProjLoading, setMlProjLoading] = useState(false);
  const timerRef = useRef(null);
  const pollRef = useRef(null);
  const chatEndRef = useRef(null);

  const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;

  const fetchSheet = useCallback(async () => {
    setLoading(true); setError(null);
    const proxies = [
      csvUrl,
      `https://corsproxy.io/?${encodeURIComponent(csvUrl)}`,
      `https://api.allorigins.win/raw?url=${encodeURIComponent(csvUrl)}`,
      `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(csvUrl)}`,
    ];
    let lastErr = null;
    for (const url of proxies) {
      try {
        const res = await fetch(url);
        if (!res.ok) { lastErr = `HTTP ${res.status}`; continue; }
        const text = await res.text();
        if (text.trim().startsWith("<")) { lastErr = "Received HTML — sheet may not be public"; continue; }
        const rows = parseCSV(text);
        const parsed = extractTeams(rows);
        if (parsed.length === 0) { lastErr = "No teams parsed — check sheet structure"; continue; }
        console.log("[Sheet] Parsed teams:", parsed.length, "| All player names:", parsed.flatMap(t => t.players.map(p => p.name)).join(", "));
        setTeams(parsed);
        setLastRefresh(new Date());
        setCountdown(POLL_MS / 1000);
        setError(null);
        setLoading(false);
        return;
      } catch (e) { lastErr = e.message; }
    }
    setError(`Failed to load: ${lastErr}. Make sure sheet is shared as "Anyone with the link can view".`);
    setLoading(false);
  }, [csvUrl]);

  useEffect(() => {
    fetchSheet();
    pollRef.current = setInterval(fetchSheet, POLL_MS);
    return () => clearInterval(pollRef.current);
  }, [fetchSheet]);

  useEffect(() => {
    timerRef.current = setInterval(() => setCountdown(c => c <= 1 ? POLL_MS / 1000 : c - 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [aiMessages]);

  // Update watchlist taken status on each poll
  const takenNames = new Set(teams.flatMap(t => t.players.map(p => p.name.toUpperCase())));
  useEffect(() => {
    setWatchlist(w => w.map(p => ({ ...p, taken: takenNames.has(p.name.toUpperCase()) })));
  }, [teams]);

  const myTeam = teams.find(t => t.name.toLowerCase().includes("jayhawks"));
  const mySpent = myTeam?.players.reduce((s, p) => s + p.salary, 0) ?? 0;
  const myRemaining = (26 - mySpent).toFixed(1);
  const myPositions = myTeam?.players.map(p => p.pos) ?? [];
  const remainingSlots = (() => {
    const rem = [...ROSTER_TEMPLATE];
    for (const pos of myPositions) { const i = rem.indexOf(pos); if (i >= 0) rem.splice(i, 1); }
    return rem;
  })();

  // Count keepers vs drafted
  const allKeepers = teams.flatMap(t => t.players.filter(p => p.isKeeper));
  const allDraftedToday = teams.flatMap(t => t.players.filter(p => !p.isKeeper));

  function buildAiContext() {
    const taken = teams.flatMap(t => t.players.map(p =>
      `${p.name} (${p.pos}/${p.mlb}) → ${t.name} @$${p.salary}M${p.isKeeper ? " [keeper]" : ""}`
    )).join("\n");

    // Use sheet data if available, else fall back to hardcoded keepers with known salaries
    const rosterPlayers = myTeam && myTeam.players.length > 0
      ? myTeam.players.map(p => ({
          pos: p.pos,
          name: p.name,
          mlb: p.mlb,
          salary: p.salary > 0 ? p.salary : (MY_KEEPER_SALARIES[p.name] || 0),
          isKeeper: p.isKeeper
        }))
      : Object.entries(MY_KEEPER_SALARIES)
          .filter(([,], i, arr) => arr.findIndex(([n]) => n === arr[i][0]) === i)
          .slice(0, 20)
          .map(([name, sal]) => ({ pos:"?", name, mlb:"", salary: sal, isKeeper: true }));
    const myRoster = rosterPlayers.map(p =>
      `  ${p.pos}: ${p.name}${p.mlb ? " ("+p.mlb+")" : ""} $${p.salary}M${p.isKeeper ? " [keeper]" : ""}`
    ).join("\n");

    const wl = watchlist.map(w => `  ${w.pos}: ${w.name}${w.taken ? " [TAKEN]" : " [available]"}${w.notes ? ` — ${w.notes}` : ""}`).join("\n") || "  (none)";
    const extra = extraContext ? `\nADDITIONAL CONTEXT / PROJECTIONS:\n${extraContext}` : "";

    const bpContext = `BP TOP 500 DYNASTY + POSITION RANKINGS — NL PLAYERS (${BP_NL_DYNASTY.length} total, sorted by dynasty rank):
MLB VETS (top ranked): ${BP_NL_DYNASTY.filter(p=>!p.isProspect).slice(0,20).map(p=>`${p.name} ${p.team} #${p.rank}`).join(", ")}
PROSPECTS: ${BP_NL_DYNASTY.filter(p=>p.isProspect).map(p=>`${p.name} ${p.team} ${p.pos} #${p.rank} dynasty${p.bpProspect ? ` (#${p.bpProspect} BP100)` : ""}${p.eta ? ` ETA:${p.eta}` : ""}`).join("; ")}`;

    const myFarmKeepers = PROSPECTS.filter(p => MY_FARM.has(p.name)).map(p => `  ${p.name} (${p.pos}, ${p.org})`).join("\n") || "  (none)";
    const nlTeamsSet = new Set(["ARI","ATL","CHC","CIN","COL","LAD","MIA","MIL","NYM","PHI","PIT","SD","SF","STL","WAS"]);
    const availableProspects = PROSPECTS.filter(p => nlTeamsSet.has(p.org) && !p.taken && !minorsClaimed[p.name])
      .map(p => {
        const ranks = [p.law&&"LAW#"+p.law, p.espn&&"ESPN#"+p.espn, p.bp&&"BP#"+p.bp, p.bpd&&"BPD#"+p.bpd].filter(Boolean).join(",");
        return "  " + p.name + " (" + p.pos + ", " + p.org + ") [" + ranks + "]";
      }).join("\n") || "  (none)";
    const takenProspects = PROSPECTS.filter(p => p.taken).map(p => "  " + p.name + " (" + p.org + ") -> " + (p.takenBy||"taken")).join("\n") || "  (none)";

    return `LIVE DRAFT STATE (${allDraftedToday.length} picks made today, ${allKeepers.length} keepers):
All taken players:
${taken || "(none yet)"}

MY TEAM — St. Louis Park Jayhawks:
${myRoster}
Salary: $${mySpent.toFixed(1)}M spent / $${myRemaining}M remaining
Positions still needed: ${remainingSlots.join(", ") || "FULL"}

MY FARM KEEPERS:
${myFarmKeepers}

MINORS DRAFT — AVAILABLE NL PROSPECTS:
${availableProspects}

MINORS DRAFT — TAKEN PROSPECTS:
${takenProspects}

MY WATCHLIST:
${wl}
${extra}

${bpContext}`;
  }

  const sendAiMessage = async (prefill) => {
    const text = prefill || aiInput.trim();
    if (!text || aiLoading) return;
    setAiInput("");
    const newMsgs = [...aiMessages, { role: "user", content: text }];
    setAiMessages(newMsgs);
    setAiLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are a fantasy baseball draft advisor for the UDICFBL — an 8-team NL-only auction keeper league. CRITICAL RULES: (1) $26M salary cap TOTAL per team — this is the entire budget for all 23 roster spots combined. If a team has $13M remaining, that $13M must cover every remaining roster spot, not just one player. Always factor in how many spots remain when discussing budget. (2) Only NL players eligible: ARI, ATL, CHC, CIN, COL, LAD, MIA, MIL, NYM, PHI, PIT, SD, SF, STL, WAS. Never suggest AL players. (3) Typical auction values: top stars $4-6M, good starters $1.5-3M, backups $0.3-1M, prospects $0.1-0.8M. The average player across the whole league costs ~$1.1M. (4) Never suggest a player will cost more than the team's remaining budget. Never suggest a total spend that exceeds $26M. Be concise and specific. Prioritize actionable advice.

${SCORING_SYSTEM}

${buildAiContext()}`,
          messages: newMsgs,
        }),
      });
      const data = await res.json();
      if (!res.ok) { console.error("AI API error:", JSON.stringify(data)); setAiMessages(m => [...m, { role: "assistant", content: `API Error ${res.status}: ${data?.error?.message || JSON.stringify(data)}` }]); setAiLoading(false); return; }
      const reply = data.content?.find(b => b.type === "text")?.text ?? "(no response)";
      setAiMessages(m => [...m, { role: "assistant", content: reply }]);
    } catch (e) {
      setAiMessages(m => [...m, { role: "assistant", content: `Error: ${e.message}` }]);
    } finally { setAiLoading(false); }
  };

  const addToWatchlist = () => {
    if (!watchName.trim()) return;
    setWatchlist(w => [...w, {
      name: watchName.trim(), pos: watchPos, notes: watchNotes.trim(),
      taken: takenNames.has(watchName.trim().toUpperCase()), id: Date.now(),
    }]);
    setWatchName(""); setWatchNotes("");
  };

  const generateProjections = async () => {
    if (mlProjLoading) return;
    setMlProjLoading(true);

    const CAP = 26;
    const teamSalaryContext = teams.length > 0
      ? teams.map(t => {
          const spent = t.players.reduce((s, p) => s + (p.salary || 0), 0);
          const remaining = (CAP - spent).toFixed(1);
          const slots = 23 - t.players.length;
          const positions = [...new Set(t.players.map(p => p.pos))].join(",");
          return `${t.name}: $${remaining}M remaining, ${slots} spots open, has: ${positions}`;
        }).join("\n")
      : "8 teams total, each with $26M cap. Estimated $8-15M remaining per team for auction picks.";

    const takenPosCounts = {};
    const takenForScarcity = teams.length > 0 ? teams.flatMap(t => t.players.map(p => p.name)) : [...OTHER_TEAM_PLAYERS];
    takenForScarcity.forEach(name => {
      const p = BP_NL_DYNASTY.find(x => x.name === name);
      if (p) takenPosCounts[p.pos] = (takenPosCounts[p.pos] || 0) + 1;
    });
    const scarcity = Object.entries(takenPosCounts).map(([pos, n]) => `${pos}: ${n} taken`).join(", ");

    const allTakenNames = teams.length > 0
      ? new Set(teams.flatMap(t => t.players.map(p => p.name)))
      : new Set([...OTHER_TEAM_PLAYERS, ...MY_ROSTER]);
    const nlAvail = BP_NL_DYNASTY.filter(p => !allTakenNames.has(p.name));
    const playerList = nlAvail.map(p => {
      const posRank = BP_NL_POS[p.name];
      const rankStr = posRank ? " [" + Object.entries(posRank).filter(([k]) => k.endsWith("Rank")).map(([k,v]) => k.replace("Rank","") + "#" + v).join(",") + "]" : "";
      return `${p.name} (${p.pos}, ${p.team}, age ${parseFloat(p.age).toFixed(1)}${p.isProspect ? ", ETA:" + (p.eta||"TBD") : ""}${rankStr}, BPD#${p.rank})`;
    }).join("\n");

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: "You are an expert fantasy baseball auction analyst for the UDICFBL — an 8-team NL-only H2H keeper league. CRITICAL RULES: (1) $26M salary cap total per team, 23 roster spots. (2) ONLY NL players are eligible — ARI, ATL, CHC, CIN, COL, LAD, MIA, MIL, NYM, PHI, PIT, SD, SF, STL, WAS. Never include AL players. (3) All 8 teams combined spend ~$208M total on ~184 players, so average player value is ~$1.1M. (4) Realistic price ranges: elite stars $4-6M max (Elly De La Cruz, Ronald Acuna), very good players $2-4M, solid starters $1-2M, backups $0.3-1M, prospects $0.1-0.8M based on ETA. No player should exceed $6M. (5) Factor in position scarcity and team salary remaining. Return ONLY a valid JSON object with no markdown or explanation.",
          messages: [{
            role: "user",
            content: "Project auction values in $M for these available NL players. Use the team context and position scarcity to calibrate prices to reflect real competitive NL-only auction pressure.\n\nTEAM SALARY CONTEXT:\n" + teamSalaryContext + "\n\nPOSITION SCARCITY (already taken):\n" + scarcity + "\n\nAVAILABLE PLAYERS:\n" + playerList + "\n\nReturn JSON only, example format: {\"Elly De La Cruz\": 4.5, \"Paul Skenes\": 3.2}"
          }]
        })
      });
      const data = await res.json();
      if (!res.ok) { console.error("Projection API error:", JSON.stringify(data)); setMlProjLoading(false); return; }
      const text = data.content?.find(b => b.type === "text")?.text ?? "{}";
      const clean = text.replace(/```json|```/g, "").trim();
      const projObj = JSON.parse(clean);
      setMlProjections(projObj);
    } catch(e) {
      console.error("Projection error:", e);
    } finally {
      setMlProjLoading(false);
    }
  };

    const ALL_POS = ["ALL","C","1B","2B","3B","SS","CO","MI","OF","UT","SP","P","RP"];

  function applyUrl() {
    const parsed = parseSheetUrl(pendingUrl);
    if (!parsed) {
      setUrlError("Couldn't parse that URL — make sure it's a full Google Sheets link");
      return;
    }
    setSheetId(parsed.sheetId);
    setGid(parsed.gid);
    setShowSettings(false);
    setUrlError(null);
  }

  const renderPlayerRow = (p, showTeam = false) => (
    <div key={`${p.team}-${p.name}`} style={S.playerRow(p.isKeeper)}>
      <span style={S.posTag(p.pos)}>{p.pos}</span>
      <span style={S.playerName(p.isKeeper, !p.isKeeper)}>
        {!p.isKeeper ? p.name : p.name}
      </span>
      {showTeam && <span style={{ fontSize: 10, color: "#334155", fontFamily: "'IBM Plex Mono', monospace" }}>{p.team.split(" ").slice(-1)}</span>}
      <span style={S.mlbTeam}>{p.mlb}</span>
      <span style={S.salary}>${p.salary.toFixed(1)}</span>
    </div>
  );

  // TABS
  const tabDefs = [
    { id: "board", label: "DRAFT BOARD" },
    { id: "myteam", label: "MY TEAM" },
    { id: "minors", label: "MINORS DRAFT" },
    { id: "mlrankings", label: "ML RANKINGS" },
    { id: "watchlist", label: `WATCHLIST${watchlist.length > 0 ? ` (${watchlist.length})` : ""}` },
    { id: "ai", label: "AI ADVISOR" },
  ];


  // Scout modal
  const ScoutModal = () => {
    if (!scoutModal) return null;
    const isESPN = scoutModal.source === "ESPN";
    const accentColor = isESPN ? "#60a5fa" : "#f0b429";
    const bgColor = isESPN ? "#1e3a5f" : "#422006";
    return (
      <div onClick={() => setScoutModal(null)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
        <div onClick={e => e.stopPropagation()} style={{ background:"#0f2744", border:`1px solid ${accentColor}`, borderRadius:8, padding:20, maxWidth:520, width:"100%", maxHeight:"80vh", overflowY:"auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
            <div>
              <div style={{ fontFamily:"'Oswald', sans-serif", fontSize:16, color:"#e2e8f0", letterSpacing:1 }}>{scoutModal.name}</div>
              <div style={{ fontSize:11, color:accentColor, fontFamily:"'IBM Plex Mono', monospace", marginTop:2 }}>{scoutModal.source} SCOUTING REPORT</div>
            </div>
            <button onClick={() => setScoutModal(null)} style={{ background:"transparent", border:"none", color:"#64748b", fontSize:18, cursor:"pointer", padding:"0 4px" }}>✕</button>
          </div>
          <div style={{ fontSize:13, color:"#cbd5e1", lineHeight:1.6 }}>{scoutModal.text}</div>
          <div style={{ marginTop:12, fontSize:10, color:"#475569", fontStyle:"italic" }}>Source: {isESPN ? "Kiley McDaniel / ESPN" : "Keith Law / The Athletic"} — paraphrased for reference</div>
        </div>
      </div>
    );
  };

  return (
    <div style={S.app}>
      <ScoutModal />
      <style>{`
        ${FONTS}
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0a1628; }
        ::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 2px; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        @keyframes spin { to{transform:rotate(360deg)} }
      `}</style>

      {/* HEADER */}
      <div style={S.header}>
        <div>
          <div style={S.headerTitle}>⚾ UDICFBL DRAFT DAY</div>
          <div style={S.headerSub}>ST. LOUIS PARK JAYHAWKS · {new Date().getFullYear()} SEASON</div>
        </div>
        <div style={S.statusBar}>
          {loading && <span style={{ display: "inline-block", width: 12, height: 12, border: "2px solid #f0b429", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />}
          <span>
            <span style={S.statusDot(!error)} />
            {error ? <span style={{ color: "#ef4444" }}>ERR</span> : lastRefresh ? <span style={{ color: "#22c55e" }}>LIVE</span> : "–"}
          </span>
          {lastRefresh && <span style={{ color: "#475569" }}>Updated {lastRefresh.toLocaleTimeString()} · next in {countdown}s</span>}
          <button onClick={fetchSheet} style={{ ...S.button("ghost"), fontSize: 11, padding: "4px 8px" }}>↺ REFRESH</button>
          <button onClick={() => setShowSettings(s => !s)} style={{ ...S.button("ghost"), fontSize: 11, padding: "4px 8px" }}>⚙</button>
        </div>
      </div>

      {/* SETTINGS PANEL */}
      {showSettings && (
        <div style={{ background: "#0f1f38", borderBottom: "1px solid #1e3a5f", padding: "12px 20px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: 1, minWidth: 300 }}>
            <label style={S.label}>GOOGLE SHEET URL</label>
            <input
              style={{ ...S.input, width: "100%" }}
              value={pendingUrl}
              onChange={e => { setPendingUrl(e.target.value); setUrlError(null); }}
              onKeyDown={e => e.key === "Enter" && applyUrl()}
              placeholder="https://docs.google.com/spreadsheets/d/..."
            />
            {urlError && <div style={{ color: "#ef4444", fontSize: 11, marginTop: 4 }}>{urlError}</div>}
          </div>
          <button onClick={applyUrl} style={S.button("gold")}>APPLY</button>
          <span style={{ fontSize: 11, color: "#475569", alignSelf: "center" }}>Paste the full Google Sheets URL</span>
        </div>
      )}

      {error && (
        <div style={{ background: "#1c0a0a", borderBottom: "1px solid #ef4444", padding: "8px 20px", fontSize: 12, color: "#ef4444" }}>
          ⚠ {error} · Make sure the sheet is publicly viewable (Share → Anyone with link)
        </div>
      )}

      {/* TABS */}
      <div style={S.tabs}>
        {tabDefs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={S.tab(activeTab === t.id)}>{t.label}</button>
        ))}
      </div>

      <div style={S.body}>

        {/* === DRAFT BOARD === */}
        {activeTab === "board" && (
          <>
            {/* Stats row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 14 }}>
              {[
                { num: teams.length, label: "TEAMS" },
                { num: allKeepers.length, label: "KEEPERS" },
                { num: allDraftedToday.length, label: "DRAFTED TODAY" },
                { num: teams.reduce((s,t) => s + t.players.length, 0), label: "TOTAL PLAYERS" },
              ].map(({ num, label }) => (
                <div key={label} style={S.statBox}>
                  <div style={S.statNum}>{num}</div>
                  <div style={S.statLabel}>{label}</div>
                </div>
              ))}
            </div>

            {/* Legend */}
            <div style={{ display: "flex", gap: 16, marginBottom: 10, fontSize: 11, color: "#64748b", fontFamily: "'IBM Plex Mono', monospace" }}>
              <span><span style={{ color: "#94a3b8" }}>Title Case</span> = keeper</span>
              <span><span style={{ color: "#f0b429" }}>ALL CAPS</span> = drafted today</span>
              <span><span style={{ color: "#60a5fa" }}>Blue border</span> = your team</span>
            </div>

            {/* Position filter */}
            <div style={{ display: "flex", gap: 4, marginBottom: 12, flexWrap: "wrap" }}>
              {ALL_POS.map(pos => (
                <button key={pos} onClick={() => setPosFilter(pos)} style={{ ...S.button(posFilter === pos ? "gold" : "default"), padding: "3px 10px", fontSize: 11 }}>{pos}</button>
              ))}
            </div>

            {/* Team grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 10 }}>
              {teams.map(team => {
                const isMe = team.name.toLowerCase().includes("jayhawks");
                const filtered = posFilter === "ALL" ? team.players : team.players.filter(p => p.pos === posFilter);
                const teamSpent = team.players.reduce((s, p) => s + p.salary, 0);
                return (
                  <div key={team.name} style={S.card(isMe)}>
                    <div style={S.cardHeader(isMe)}>
                      <span style={S.cardTitle(isMe)}>{isMe ? "★ " : ""}{team.name.toUpperCase()}</span>
                      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#f0b429" }}>
                        ${teamSpent.toFixed(1)}M / $26M
                      </span>
                    </div>
                    {filtered.length === 0
                      ? <div style={{ padding: "8px 10px", fontSize: 11, color: "#334155" }}>No {posFilter} players</div>
                      : filtered.map(p => (
                          <div key={p.name} style={{ display: "flex", alignItems: "center", padding: "3px 10px", borderBottom: "1px solid #0f1f38", gap: 6 }}>
                            <span style={S.posTag(p.pos)}>{p.pos}</span>
                            <span style={{ ...S.playerName(p.isKeeper, !p.isKeeper), fontSize: 11 }}>{p.name}</span>
                            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#334155" }}>{p.mlb}</span>
                            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#3d5a80" }}>${p.salary.toFixed(1)}</span>
                          </div>
                        ))
                    }
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* === MY TEAM === */}
        {activeTab === "myteam" && (
          <div style={{ maxWidth: 700 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 16 }}>
              {[
                { num: `$${mySpent.toFixed(1)}M`, label: "SPENT" },
                { num: `$${myRemaining}M`, label: "REMAINING" },
                { num: remainingSlots.length, label: "SLOTS LEFT" },
              ].map(({ num, label }) => (
                <div key={label} style={S.statBox}>
                  <div style={S.statNum}>{num}</div>
                  <div style={S.statLabel}>{label}</div>
                </div>
              ))}
            </div>

            {remainingSlots.length > 0 && (
              <div style={{ background: "#0f2040", border: "1px solid #1e3a5f", borderRadius: 6, padding: "10px 14px", marginBottom: 12 }}>
                <div style={{ ...S.label, marginBottom: 6 }}>POSITIONS NEEDED</div>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {remainingSlots.map((pos, i) => (
                    <span key={i} style={{ ...S.posTag(pos), fontSize: 11, padding: "2px 7px" }}>{pos}</span>
                  ))}
                </div>
              </div>
            )}

            <div style={S.card(true)}>
              <div style={S.cardHeader(true)}>
                <span style={S.cardTitle(true)}>★ ST. LOUIS PARK JAYHAWKS ROSTER</span>
                <span style={{ fontSize: 11, color: "#64748b" }}>{myTeam?.players.length ?? 0}/23</span>
              </div>
              {myTeam ? (
                myTeam.players.map(p => (
                  <div key={p.name} style={{ display: "flex", alignItems: "center", padding: "5px 12px", borderBottom: "1px solid #0f1f38", gap: 8 }}>
                    <span style={S.posTag(p.pos)}>{p.pos}</span>
                    <span style={{ flex: 1, fontSize: 13, color: !p.isKeeper ? "#f0b429" : "#cbd5e1", fontWeight: !p.isKeeper ? 600 : 400 }}>{p.name}</span>
                    <span style={{ fontSize: 11, color: "#475569", fontFamily: "'IBM Plex Mono', monospace" }}>{p.mlb}</span>
                    <span style={{ fontSize: 12, color: "#3d5a80", fontFamily: "'IBM Plex Mono', monospace" }}>${p.salary.toFixed(1)}M</span>
                    <span style={{ fontSize: 10, padding: "1px 6px", borderRadius: 10, background: p.isKeeper ? "#1e3a5f" : "#422006", color: p.isKeeper ? "#64748b" : "#f0b429" }}>
                      {p.isKeeper ? "KEEPER" : "NEW"}
                    </span>
                  </div>
                ))
              ) : (
                <div style={{ padding: 16, color: "#475569", fontSize: 13 }}>No roster data yet — waiting for sheet to load.</div>
              )}
            </div>
          </div>
        )}

        {/* === WATCHLIST === */}
        {activeTab === "mlrankings" && (() => {
          const posOrder = ["C","1B","2B","3B","SS","OF","DH","SP","RHP","LHP","RP"];
          const posGroup = (pos) => {
            if (pos === "C") return "C";
            if (pos === "1B") return "1B";
            if (pos === "2B") return "2B";
            if (pos === "3B") return "3B";
            if (pos === "SS") return "SS";
            if (pos === "OF") return "OF";
            if (["SP","RHP","LHP","RP"].includes(pos)) return "P";
            if (pos === "DH") return "DH";
            return "OTHER";
          };

          const posGroups = ["ALL","C","1B","2B","3B","SS","OF","P","DH"];
          // Combine live sheet + hardcoded sets — union means no misses from name differences
          const allSheetNames = new Set(teams.flatMap(t => t.players.map(p => p.name)));
          const mySheetNames = new Set((myTeam?.players || []).map(p => p.name));
          // Normalize: lowercase, strip accents, strip Jr/II/III, strip non-alpha
          const norm = n => n.toLowerCase().normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/\s+(jr\.?|sr\.?|ii|iii|iv)$/i, "")
            .replace(/[^a-z ]/g, "").trim();
          const allSheetNorm = new Set(teams.flatMap(t => t.players.map(p => norm(p.name))));
          const mySheetNorm = new Set((myTeam?.players || []).map(p => norm(p.name)));
          const myRosterNorm = new Set([...MY_ROSTER].map(norm));
          const otherHardcodedNorm = new Set([...OTHER_TEAM_PLAYERS].map(norm));
          const myNames = { has: n => mySheetNorm.has(norm(n)) || myRosterNorm.has(norm(n)) };
          const otherTeamNames = {
            has: n => {
              const nn = norm(n);
              if (teams.length > 0) return allSheetNorm.has(nn) && !mySheetNorm.has(nn);
              return otherHardcodedNorm.has(nn);
            }
          };
          const filtered = BP_NL_DYNASTY
            .filter(p => !mlHideTaken || (!otherTeamNames.has(p.name) && !myNames.has(p.name)))
            .filter(p => mlPosFilter === "ALL" || posGroup(p.pos) === mlPosFilter)
            .filter(p => !mlShowProspectsOnly || p.isProspect)
            .filter(p => !mlSearch || p.name.toLowerCase().includes(mlSearch.toLowerCase()) || p.team.toLowerCase().includes(mlSearch.toLowerCase()));
          return (
            <div style={{padding:12}}>
              <div style={{display:"flex",gap:8,marginBottom:10,flexWrap:"wrap",alignItems:"center"}}>
                <input value={mlSearch} onChange={e=>setMlSearch(e.target.value)} placeholder="Search player or team..." style={{background:"#0f2744",border:"1px solid #1e3a5f",borderRadius:4,color:"#e2e8f0",padding:"4px 8px",fontSize:12,width:160}}/>
                {posGroups.map(pg => (
                  <button key={pg} onClick={()=>setMlPosFilter(pg)} style={{fontSize:10,padding:"2px 8px",borderRadius:3,border:"1px solid",borderColor:mlPosFilter===pg?"#60a5fa":"#1e3a5f",background:mlPosFilter===pg?"#1e3a5f":"transparent",color:mlPosFilter===pg?"#60a5fa":"#64748b",cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace"}}>{pg}</button>
                ))}
                <button onClick={()=>setMlHideTaken(v=>!v)} style={{fontSize:10,padding:"2px 8px",borderRadius:3,border:"1px solid",borderColor:mlHideTaken?"#ef4444":"#1e3a5f",background:mlHideTaken?"#2d0a0a":"transparent",color:mlHideTaken?"#ef4444":"#64748b",cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace"}}>HIDE TAKEN</button>
                <button onClick={()=>setMlShowProspectsOnly(v=>!v)} style={{fontSize:10,padding:"2px 8px",borderRadius:3,border:"1px solid",borderColor:mlShowProspectsOnly?"#f0b429":"#1e3a5f",background:mlShowProspectsOnly?"#422006":"transparent",color:mlShowProspectsOnly?"#f0b429":"#64748b",cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace"}}>PROSPECTS ONLY</button>
                <button onClick={generateProjections} disabled={mlProjLoading} style={{fontSize:10,padding:"2px 10px",borderRadius:3,border:"1px solid",borderColor:"#22c55e",background:mlProjLoading?"#0d2a1a":"transparent",color:mlProjLoading?"#64748b":"#22c55e",cursor:mlProjLoading?"default":"pointer",fontFamily:"'IBM Plex Mono',monospace",marginLeft:"auto"}}>
                  {mlProjLoading ? "GENERATING..." : Object.keys(mlProjections).length > 0 ? "↻ REFRESH PROJECTIONS" : "⚡ GENERATE PROJECTIONS"}
                </button>
                <span style={{fontSize:10,color:"#475569",fontFamily:"'IBM Plex Mono',monospace"}}>{filtered.length} players</span>
              </div>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                  <thead>
                    <tr style={{borderBottom:"1px solid #1e3a5f"}}>
                      {["RANK","NAME","TEAM","POS","AGE","ETA","BP100","POS RANK","PROJ $","STATUS"].map(h=>(
                        <th key={h} style={{padding:"4px 8px",textAlign:"left",color:"#475569",fontFamily:"'IBM Plex Mono',monospace",fontSize:10,fontWeight:600,whiteSpace:"nowrap"}}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => {
                      const isMine = myNames.has(p.name);
                      const isFarm = MY_FARM.has(p.name);
                      const isTaken = otherTeamNames.has(p.name);
                      const rowBg = isMine ? "rgba(240,180,41,0.08)" : isFarm ? "rgba(34,197,94,0.06)" : "transparent";
                      const nameColor = isMine ? "#f0b429" : isFarm ? "#22c55e" : isTaken ? "#334155" : "#e2e8f0";
                      const rowOpacity = isTaken ? 0.45 : 1;
                      return (
                        <tr key={p.name+p.rank} style={{borderBottom:"1px solid #0d1f35",background:rowBg,opacity:rowOpacity}}>
                          <td style={{padding:"4px 8px",color:"#94a3b8",fontFamily:"'IBM Plex Mono',monospace",fontWeight:600}}>#{p.rank}</td>
                          <td style={{padding:"4px 8px",whiteSpace:"nowrap"}}>
                            <span style={{color: nameColor,fontWeight: isMine||isFarm?700:400}}>
                              {p.name}
                            </span>
                            {isMine && <span style={{marginLeft:6,fontSize:9,padding:"1px 4px",borderRadius:2,background:"#422006",color:"#f0b429",fontFamily:"'IBM Plex Mono',monospace"}}>MINE</span>}
                            {isFarm && <span style={{marginLeft:6,fontSize:9,padding:"1px 4px",borderRadius:2,background:"#14532d",color:"#22c55e",fontFamily:"'IBM Plex Mono',monospace"}}>FARM</span>}
                          </td>
                          <td style={{padding:"4px 8px",color:"#64748b",fontFamily:"'IBM Plex Mono',monospace"}}>{p.team}</td>
                          <td style={{padding:"4px 8px",color:"#94a3b8",fontFamily:"'IBM Plex Mono',monospace"}}>{p.pos}{p.secPos?`/${p.secPos}`:""}</td>
                          <td style={{padding:"4px 8px",color:"#64748b",fontFamily:"'IBM Plex Mono',monospace"}}>{parseFloat(p.age).toFixed(1)}</td>
                          <td style={{padding:"4px 8px",color: p.eta?"#f0b429":"#475569",fontFamily:"'IBM Plex Mono',monospace"}}>{p.eta||"—"}</td>
                          <td style={{padding:"4px 8px",color: p.bpProspect?"#a78bfa":"#475569",fontFamily:"'IBM Plex Mono',monospace"}}>{p.bpProspect?`#${p.bpProspect}`:"—"}</td>
                          <td style={{padding:"4px 8px",color:"#34d399",fontFamily:"'IBM Plex Mono',monospace",fontSize:10}}>
                            {(() => {
                              const pr = BP_NL_POS[p.name];
                              if (!pr) return "—";
                              const posRanks = Object.entries(pr).filter(([k])=>k.endsWith('Rank')).map(([k,v])=>`${k.replace('Rank','')} #${v}`);
                              return posRanks.join(", ") || "—";
                            })()}
                          </td>
                          <td style={{padding:"4px 8px",fontFamily:"'IBM Plex Mono',monospace",fontWeight:600}}>
                            {mlProjections[p.name] != null
                              ? <span style={{color: mlProjections[p.name] >= 3 ? "#f0b429" : mlProjections[p.name] >= 1.5 ? "#60a5fa" : "#94a3b8"}}>
                                  ${mlProjections[p.name].toFixed(1)}M
                                </span>
                              : <span style={{color:"#334155"}}>—</span>
                            }
                          </td>
                          <td style={{padding:"4px 8px"}}>
                            {p.isProspect
                              ? <span style={{fontSize:9,padding:"1px 5px",borderRadius:2,background:"#422006",color:"#f0b429",fontFamily:"'IBM Plex Mono',monospace"}}>PROSPECT</span>
                              : <span style={{fontSize:9,padding:"1px 5px",borderRadius:2,background:"#0d1f35",color:"#475569",fontFamily:"'IBM Plex Mono',monospace"}}>MLB VET</span>
                            }
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {activeTab === "watchlist" && (
          <div style={{ maxWidth: 700 }}>
            {/* Add player */}
            <div style={{ background: "#0f2040", border: "1px solid #1e3a5f", borderRadius: 6, padding: 14, marginBottom: 16 }}>
              <div style={{ ...S.label, marginBottom: 10 }}>ADD TARGET PLAYER</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  style={{ ...S.input, flex: 2, minWidth: 160 }}
                  placeholder="Player name (exact)"
                  value={watchName}
                  onChange={e => setWatchName(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addToWatchlist()}
                />
                <select
                  style={{ ...S.input, minWidth: 80 }}
                  value={watchPos}
                  onChange={e => setWatchPos(e.target.value)}
                >
                  {["C","1B","2B","3B","SS","CO","MI","OF","UT","SP","P","RP"].map(p => <option key={p}>{p}</option>)}
                </select>
                <input
                  style={{ ...S.input, flex: 2, minWidth: 160 }}
                  placeholder="Notes (e.g. priority, max bid)"
                  value={watchNotes}
                  onChange={e => setWatchNotes(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addToWatchlist()}
                />
                <button onClick={addToWatchlist} style={S.button("gold")}>+ ADD</button>
              </div>
            </div>

            {watchlist.length === 0 ? (
              <div style={{ color: "#475569", fontSize: 13, textAlign: "center", padding: 32 }}>
                No targets yet. Add players you're considering bidding on.
              </div>
            ) : (
              <div style={S.card(false)}>
                <div style={S.cardHeader(false)}>
                  <span style={S.cardTitle(false)}>TARGETS ({watchlist.filter(p => !p.taken).length} available · {watchlist.filter(p => p.taken).length} taken)</span>
                </div>
                {watchlist.map(p => (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", padding: "8px 12px", borderBottom: "1px solid #0f1f38", gap: 8, opacity: p.taken ? 0.4 : 1 }}>
                    <span style={S.posTag(p.pos)}>{p.pos}</span>
                    <span style={{ flex: 1, fontSize: 13, color: p.taken ? "#475569" : "#e2e8f0", textDecoration: p.taken ? "line-through" : "none" }}>{p.name}</span>
                    {p.notes && <span style={{ fontSize: 11, color: "#475569", fontStyle: "italic" }}>{p.notes}</span>}
                    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 10, background: p.taken ? "#1c0a0a" : "#0a2a1a", color: p.taken ? "#ef4444" : "#22c55e" }}>
                      {p.taken ? "TAKEN" : "AVAILABLE"}
                    </span>
                    <button onClick={() => removeFromWatchlist(p.id)} style={{ ...S.button("ghost"), fontSize: 14, padding: "0 6px", color: "#ef4444" }}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* === AI ADVISOR === */}
        {activeTab === "ai" && (
          <div style={{ maxWidth: 760 }}>
            {/* Extra context */}
            <div style={{ marginBottom: 12 }}>
              <label style={S.label}>PASTE PROJECTIONS / RANKINGS (optional — paste from FanGraphs, FantasyPros, etc.)</label>
              <textarea
                style={{ ...S.input, width: "100%", height: 80, resize: "vertical", fontSize: 11 }}
                placeholder="Paste any player rankings, projections, or notes here. This context will be included with every AI message."
                value={extraContext}
                onChange={e => setExtraContext(e.target.value)}
              />
            </div>

            {/* Quick prompts */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
              {[
                "Who should I target next based on my roster needs?",
                "What positions are other teams stacking? Where's the value?",
                "Suggest a strategy for the rest of my budget.",
                "Who on my watchlist should I prioritize?",
                "Which scoring categories am I strongest/weakest in?",
              ].map(q => (
                <button key={q} onClick={() => sendAiMessage(q)} style={{ ...S.button("default"), fontSize: 11, padding: "4px 10px" }}>
                  {q.length > 45 ? q.slice(0, 45) + "…" : q}
                </button>
              ))}
            </div>

            {/* Chat */}
            <div style={{ background: "#0b1a2e", border: "1px solid #1e3a5f", borderRadius: 6, overflow: "hidden" }}>
              <div style={{ ...S.scrollBox, maxHeight: 380, padding: "12px 14px" }}>
                {aiMessages.length === 0 && (
                  <div style={{ color: "#475569", fontSize: 13, textAlign: "center", padding: 20 }}>
                    Ask anything about your draft strategy. I have full context of the live draft state, your roster, and scoring rules.
                  </div>
                )}
                {aiMessages.map((m, i) => (
                  <div key={i} style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ fontSize: 10, color: "#475569", fontFamily: "'IBM Plex Mono', monospace", marginBottom: 3, alignSelf: m.role === "user" ? "flex-end" : "flex-start" }}>
                      {m.role === "user" ? "YOU" : "AI ADVISOR"}
                    </div>
                    <div style={S.chatBubble(m.role)}>
                      {m.content.split("\n").map((line, j) => <div key={j}>{line || "\u00a0"}</div>)}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div style={S.chatBubble("assistant")}>
                    <span style={{ animation: "pulse 1s infinite", color: "#f0b429" }}>Analyzing draft…</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div style={{ borderTop: "1px solid #1e3a5f", padding: "10px 12px", display: "flex", gap: 8 }}>
                <input
                  style={{ ...S.input, flex: 1 }}
                  placeholder="Ask about strategy, targets, value plays…"
                  value={aiInput}
                  onChange={e => setAiInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendAiMessage()}
                />
                <button onClick={() => sendAiMessage()} disabled={aiLoading} style={{ ...S.button("gold"), opacity: aiLoading ? 0.5 : 1 }}>ASK</button>
              </div>
            </div>

            <div style={{ fontSize: 11, color: "#334155", marginTop: 8, fontFamily: "'IBM Plex Mono', monospace" }}>
              Context: {teams.reduce((s,t) => s + t.players.length, 0)} players tracked · {myTeam?.players.length ?? 0} on my team · {watchlist.length} on watchlist
            </div>
          </div>
        )}


        {/* === MINORS DRAFT === */}
        {activeTab === "minors" && (() => {
          const claimedCount = Object.values(minorsClaimed).filter(Boolean).length;
          const allPos = ["ALL","C","1B","2B","3B","SS","OF","RHP","LHP","SP","RP"];

          const filtered = PROSPECTS.filter(p => {
            const isNL = NL_TEAMS.has(p.org);
            if (minorsFilter === "NL" && !isNL) return false;
            if (minorsFilter === "AL" && isNL) return false;
            if (minorsPosFilter !== "ALL" && !p.pos.includes(minorsPosFilter)) return false;
            if (minorsSearch && !p.name.toLowerCase().includes(minorsSearch.toLowerCase()) && !p.org.toLowerCase().includes(minorsSearch.toLowerCase())) return false;
            return true;
          }).sort((a,b) => {
            const aMin = Math.min(...[a.law,a.espn,a.bp,a.bpd].filter(x=>x>0).concat([999]));
            const bMin = Math.min(...[b.law,b.espn,b.bp,b.bpd].filter(x=>x>0).concat([999]));
            return aMin - bMin;
          });

          const listCount = p => [p.law,p.espn,p.bp,p.bpd].filter(x=>x>0).length;

          return (
            <div>
              {/* Stats */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8, marginBottom:14 }}>
                {[
                  { num: PROSPECTS.filter(p=>NL_TEAMS.has(p.org)).length, label:"NL PROSPECTS" },
                  { num: PROSPECTS.filter(p=>NL_TEAMS.has(p.org) && [p.law,p.espn,p.bp,p.bpd].filter(x=>x>0).length>=2).length, label:"ON 2+ LISTS" },
                  { num: claimedCount, label:"CLAIMED" },
                  { num: filtered.filter(p=>!p.taken && !minorsClaimed[p.name]).length, label:"AVAILABLE" },
                ].map(({num,label}) => (
                  <div key={label} style={S.statBox}>
                    <div style={S.statNum}>{num}</div>
                    <div style={S.statLabel}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Filters */}
              <div style={{ display:"flex", gap:8, marginBottom:10, flexWrap:"wrap", alignItems:"center" }}>
                <div style={{ display:"flex", gap:2 }}>
                  {["NL","AL","ALL"].map(f => (
                    <button key={f} onClick={()=>setMinorsFilter(f)} style={{...S.button(minorsFilter===f?"gold":"default"), padding:"3px 12px", fontSize:11}}>{f}</button>
                  ))}
                </div>
                <div style={{ display:"flex", gap:2, flexWrap:"wrap" }}>
                  {allPos.map(p => (
                    <button key={p} onClick={()=>setMinorsPosFilter(p)} style={{...S.button(minorsPosFilter===p?"gold":"default"), padding:"3px 8px", fontSize:11}}>{p}</button>
                  ))}
                </div>
                <input
                  style={{...S.input, padding:"4px 8px", fontSize:11, width:160}}
                  placeholder="Search name or org…"
                  value={minorsSearch}
                  onChange={e=>setMinorsSearch(e.target.value)}
                />
              </div>

              {/* Legend */}
              <div style={{ display:"flex", gap:16, marginBottom:10, fontSize:11, color:"#64748b", fontFamily:"'IBM Plex Mono', monospace" }}>
                <span><span style={{color:"#f0b429"}}>LAW</span> = Keith Law / Athletic</span>
                <span><span style={{color:"#60a5fa"}}>ESPN</span> = Kiley McDaniel</span>
                <span><span style={{color:"#a78bfa"}}>BP</span> = Baseball Prospectus Top 100 · <span style={{color:"#34d399"}}>BPD</span> = Baseball Prospectus Dynasty</span>
                <span><span style={{color:"#22c55e"}}>●</span> = NL org</span>
              </div>

              {/* Prospect table */}
              <div style={S.card(false)}>
                <div style={S.cardHeader(false)}>
                  <span style={S.cardTitle(false)}>PROSPECTS ({filtered.length})</span>
                  <button onClick={()=>setMinorsClaimed({})} style={{...S.button("ghost"), fontSize:10, padding:"2px 6px"}}>RESET ALL</button>
                </div>
                <div style={{ overflowY:"auto", maxHeight:520 }}>
                  {filtered.map(p => {
                    const isNL = NL_TEAMS.has(p.org);
                    const claimed = minorsClaimed[p.name];
                    const onLists = listCount(p);
                    return (
                      <div key={p.name} style={{ display:"flex", alignItems:"center", padding:"5px 12px", borderBottom:"1px solid #0f1f38", gap:8, opacity: (claimed || p.taken) ? 0.35 : 1, background: (claimed || p.taken) ? "#0a1628" : MY_FARM.has(p.name) ? "#0a2010" : "transparent" }}>
                        {/* NL indicator */}
                        <span style={{ fontSize:8, color: isNL ? "#22c55e" : "#334155" }}>●</span>
                        {/* Pos */}
                        <span style={{...S.posTag(p.pos.split("/")[0]), minWidth:32, fontSize:9}}>{p.pos}</span>
                        {/* Name */}
                        <span style={{ flex:1, fontSize:12, color: (claimed || p.taken) ? "#475569" : MY_FARM.has(p.name) ? "#22c55e" : onLists>=2 ? "#f0b429" : "#e2e8f0", fontWeight: MY_FARM.has(p.name) || onLists>=2 ? 600 : 400, textDecoration: (claimed || p.taken) ? "line-through" : "none" }}>{p.name}{MY_FARM.has(p.name) && <span style={{fontSize:9, marginLeft:5, color:"#22c55e", fontFamily:"'IBM Plex Mono', monospace"}}>★ MINE</span>}</span>
                        {/* Org */}
                        <span style={{ fontSize:11, fontFamily:"'IBM Plex Mono', monospace", color: isNL ? "#22c55e" : "#475569", minWidth:28 }}>{p.org}</span>
                        {/* Rankings */}
                        <div style={{ display:"flex", gap:4, minWidth:160, justifyContent:"flex-end" }}>
                          {p.law>0 && <span onClick={(e) => { e.stopPropagation(); const blurb = LAW_BLURBS[p.name]; if(blurb) setScoutModal({name:p.name, source:"LAW", text:blurb}); }} style={{ fontSize:10, padding:"1px 5px", borderRadius:3, background:"#422006", color:"#f0b429", fontFamily:"'IBM Plex Mono', monospace", cursor: LAW_BLURBS[p.name] ? "pointer" : "default", textDecoration: LAW_BLURBS[p.name] ? "underline" : "none", textDecorationStyle:"dotted" }}>LAW #{p.law}</span>}
                          {p.espn>0 && <span onClick={(e) => { e.stopPropagation(); const blurb = ESPN_BLURBS[p.name]; if(blurb) setScoutModal({name:p.name, source:"ESPN", text:blurb}); }} style={{ fontSize:10, padding:"1px 5px", borderRadius:3, background:"#1e3a5f", color:"#60a5fa", fontFamily:"'IBM Plex Mono', monospace", cursor: ESPN_BLURBS[p.name] ? "pointer" : "default", textDecoration: ESPN_BLURBS[p.name] ? "underline" : "none", textDecorationStyle:"dotted" }}>ESPN #{p.espn}</span>}
                          {p.bp>0 && <span style={{ fontSize:10, padding:"1px 5px", borderRadius:3, background:"#2d1f5e", color:"#a78bfa", fontFamily:"'IBM Plex Mono', monospace" }}>BP #{p.bp}</span>}
                          {p.bpd>0 && <span style={{ fontSize:10, padding:"1px 5px", borderRadius:3, background:"#064e3b", color:"#34d399", fontFamily:"'IBM Plex Mono', monospace" }}>BPD #{p.bpd}</span>}
                        </div>
                        {/* Claim toggle */}
                        {p.taken
                          ? <span style={{ fontSize:10, padding:"2px 8px", borderRadius:3, background:"#1a0a0a", color:"#ef4444", fontFamily:"'IBM Plex Mono', monospace", minWidth:60, textAlign:"center", display:"inline-block" }}>TAKEN {p.takenBy}</span>
                          : <button
                              onClick={()=>setMinorsClaimed(c=>({...c,[p.name]:!c[p.name]}))}
                              style={{...S.button(claimed?"ghost":"default"), fontSize:10, padding:"2px 8px", minWidth:60}}
                            >{claimed ? "UNDO" : "CLAIM"}</button>
                        }
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
