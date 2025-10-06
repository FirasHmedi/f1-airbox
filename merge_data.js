const fs = require('fs');
const path = require('path');

// Read the backup files
const driversBackup = JSON.parse(
  fs.readFileSync('android/app/src/main/res/raw/drivers_backup.json', 'utf8')
);
const teamsBackup = JSON.parse(
  fs.readFileSync('android/app/src/main/res/raw/teams_backup.json', 'utf8')
);
const raceScheduleBackup = JSON.parse(
  fs.readFileSync(
    'android/app/src/main/res/raw/race_schedule_backup.json',
    'utf8'
  )
);

// Read the current data.json
const currentData = JSON.parse(fs.readFileSync('src/assets/data.json', 'utf8'));

// Update drivers section
currentData.standings.drivers = driversBackup.map(driver => ({
  position: driver.position,
  driver: driver.name,
  team: driver.team,
  points: driver.points,
  acronym: driver.acronym,
  driver_number: driver.driver_number,
  first_name: driver.first_name,
  last_name: driver.last_name,
  podiums: driver.podiums,
  poles: driver.poles,
  wins: driver.wins,
  team_colour: driver.team_colour,
}));

// Update teams section
currentData.standings.teams = teamsBackup.map(team => ({
  position: team.position,
  points: team.points,
  wins: team.wins,
  podiums: team.podiums,
  poles: team.poles,
  car_name: team.car_name,
  teammates_names: team.teammates_names,
  drivers_numbers: team.drivers_numbers,
  name: team.name,
  team_colour: team.team_colour,
}));

// Update race schedule - find the last race and add the new one
const lastRaceNumber = Math.max(
  ...currentData.race_schedule.map(race => race.race_number)
);
raceScheduleBackup.race_number = lastRaceNumber + 1;
currentData.race_schedule.push(raceScheduleBackup);

// Write the updated data.json
fs.writeFileSync('src/assets/data.json', JSON.stringify(currentData, null, 2));

console.log('Data.json updated successfully!');
console.log(`Updated ${driversBackup.length} drivers`);
console.log(`Updated ${teamsBackup.length} teams`);
console.log(`Added race ${raceScheduleBackup.race_number} to schedule`);
