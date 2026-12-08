// Super Bowl history, I (Jan 1967) through LX (Feb 2026). Curated by hand: ESPN has no feed for this.
// Ad prices are the usual quoted rate for a 30-second spot (USD thousands); LX is an approximate.

const T = {
  GB: ['gb', 'Green Bay Packers'], KC: ['kc', 'Kansas City Chiefs'], OAK: ['lv', 'Oakland Raiders'],
  LAR_: ['lar', 'Los Angeles Rams'], NYJ: ['nyj', 'New York Jets'], BAL_: ['ind', 'Baltimore Colts'],
  MIN: ['min', 'Minnesota Vikings'], DAL: ['dal', 'Dallas Cowboys'], MIA: ['mia', 'Miami Dolphins'],
  WSH: ['wsh', 'Washington'], PIT: ['pit', 'Pittsburgh Steelers'], DEN: ['den', 'Denver Broncos'],
  PHI: ['phi', 'Philadelphia Eagles'], SF: ['sf', 'San Francisco 49ers'], CIN: ['cin', 'Cincinnati Bengals'],
  LAI: ['lv', 'Los Angeles Raiders'], CHI: ['chi', 'Chicago Bears'], NE: ['ne', 'New England Patriots'],
  NYG: ['nyg', 'New York Giants'], BUF: ['buf', 'Buffalo Bills'], SD: ['lac', 'San Diego Chargers'],
  ATL: ['atl', 'Atlanta Falcons'], STL: ['lar', 'St. Louis Rams'], TEN: ['ten', 'Tennessee Titans'],
  BAL: ['bal', 'Baltimore Ravens'], TB: ['tb', 'Tampa Bay Buccaneers'], CAR: ['car', 'Carolina Panthers'],
  IND: ['ind', 'Indianapolis Colts'], SEA: ['sea', 'Seattle Seahawks'], ARI: ['ari', 'Arizona Cardinals'],
  NO: ['no', 'New Orleans Saints'], RAMS: ['lar', 'Los Angeles Rams'], DENV: ['den', 'Denver Broncos'],
}

const CBS = 'CBS', NBC = 'NBC', ABC = 'ABC', FOX = 'FOX'

// [numeral, season, date, stadium, city, winner, wScore, loser, lScore, mvp, mvpPos, network, [call], halftime, ad30K, story, extra]
const ROWS = [
  ['I', 1966, '1967-01-15', 'Los Angeles Memorial Coliseum', 'Los Angeles, CA', 'GB', 35, 'KC', 10, 'Bart Starr', 'QB', 'CBS + NBC', ['Ray Scott', 'Jack Whitaker', 'Curt Gowdy', 'Paul Christman'], 'University of Arizona and Grambling State marching bands, with trumpeter Al Hirt', 42, 'The first "AFL-NFL World Championship Game." Green Bay led only 14-10 at halftime before pulling away; it was simulcast on two networks and the game was not a sellout.', null],
  ['II', 1967, '1968-01-14', 'Orange Bowl', 'Miami, FL', 'GB', 33, 'OAK', 14, 'Bart Starr', 'QB', CBS, ['Jack Whitaker', 'Ray Scott'], 'Grambling State marching band', 54, "Vince Lombardi's last game as Packers head coach. The trophy was later named in his honor.", null],
  ['III', 1968, '1969-01-12', 'Orange Bowl', 'Miami, FL', 'NYJ', 16, 'BAL_', 7, 'Joe Namath', 'QB', NBC, ['Curt Gowdy', 'Al DeRogatis'], 'Florida A&M Marching 100', 55, 'Joe Namath guaranteed the win as an 18-point underdog and delivered it, the AFL\'s first Super Bowl victory and the game that made the merger credible.', null],
  ['IV', 1969, '1970-01-11', 'Tulane Stadium', 'New Orleans, LA', 'KC', 23, 'MIN', 7, 'Len Dawson', 'QB', CBS, ['Jack Buck', 'Pat Summerall'], 'Carol Channing and the Southern University marching band', 78.2, 'The last game before the AFL-NFL merger took effect. Coach Hank Stram was famously wired for sound by NFL Films ("Just keep matriculating the ball down the field, boys").', null],
  ['V', 1970, '1971-01-17', 'Orange Bowl', 'Miami, FL', 'IND', 16, 'DAL', 13, 'Chuck Howley', 'LB', NBC, ['Curt Gowdy', 'Al DeRogatis'], 'Southeast Missouri State Marching Band, with Anita Bryant', 72, 'The "Blunder Bowl": 11 turnovers and Jim O\'Brien\'s 32-yard field goal with five seconds left. Dallas linebacker Chuck Howley is still the only player from the losing team to be named MVP.', 'MVP from the losing team'],
  ['VI', 1971, '1972-01-16', 'Tulane Stadium', 'New Orleans, LA', 'DAL', 24, 'MIA', 3, 'Roger Staubach', 'QB', CBS, ['Ray Scott', 'Pat Summerall'], 'Ella Fitzgerald, Carol Channing and the U.S. Air Force Academy Drill Team', 86, 'Dallas dominated on the ground and held Miami without a touchdown, the only Super Bowl in which a team has failed to score a TD. Miami\'s 3 points are tied for the fewest by any team.', null],
  ['VII', 1972, '1973-01-14', 'Los Angeles Memorial Coliseum', 'Los Angeles, CA', 'MIA', 14, 'WSH', 7, 'Jake Scott', 'S', NBC, ['Curt Gowdy', 'Don Meredith'], 'University of Michigan Marching Band, with Woody Herman', 86, 'The Dolphins completed the only perfect season in NFL history (17-0). Garo Yepremian\'s botched field-goal pass turned into a Redskins touchdown.', 'Perfect 17-0 season'],
  ['VIII', 1973, '1974-01-13', 'Rice Stadium', 'Houston, TX', 'MIA', 24, 'MIN', 7, 'Larry Csonka', 'RB', CBS, ['Tom Brookshier', 'Pat Summerall'], 'University of Texas Longhorn Band and Judy Mallett', 103, 'Csonka ran for 145 yards and two scores while Bob Griese threw just seven passes. Miami became the first back-to-back champion since Green Bay.', null],
  ['IX', 1974, '1975-01-12', 'Tulane Stadium', 'New Orleans, LA', 'PIT', 16, 'MIN', 6, 'Franco Harris', 'RB', NBC, ['Curt Gowdy', 'Al DeRogatis'], 'Mercer Ellington and the Grambling State band', 107, 'The first Steelers championship and the lowest-scoring Super Bowl at the half (2-0). Harris ran for a then-record 158 yards.', null],
  ['X', 1975, '1976-01-18', 'Orange Bowl', 'Miami, FL', 'PIT', 21, 'DAL', 17, 'Lynn Swann', 'WR', CBS, ['Pat Summerall', 'Tom Brookshier'], 'Up with People', 110, 'Lynn Swann\'s acrobatic catches (four for 161 yards) became the stuff of legend. Dallas had a Hail Mary to win it in the final seconds and fell short.', null],
  ['XI', 1976, '1977-01-09', 'Rose Bowl', 'Pasadena, CA', 'OAK', 32, 'MIN', 14, 'Fred Biletnikoff', 'WR', NBC, ['Curt Gowdy', 'Don Meredith'], 'Los Angeles Unified School District All-City Band', 125, 'John Madden\'s Raiders won their first title and the Vikings lost their fourth Super Bowl, a record they still hold.', null],
  ['XII', 1977, '1978-01-15', 'Louisiana Superdome', 'New Orleans, LA', 'DAL', 27, 'DEN', 10, 'Harvey Martin / Randy White', 'DE / DT', CBS, ['Pat Summerall', 'Tom Brookshier'], 'Tyler Apache Belles, with Pete Fountain and Al Hirt', 162, 'The Doomsday Defense forced eight turnovers, and the game gave the Super Bowl its first co-MVPs. First Super Bowl played indoors.', 'Co-MVPs'],
  ['XIII', 1978, '1979-01-21', 'Orange Bowl', 'Miami, FL', 'PIT', 35, 'DAL', 31, 'Terry Bradshaw', 'QB', NBC, ['Curt Gowdy', 'John Brodie'], '"Salute to the Caribbean," a Caribbean-themed pageant', 185, 'The first rematch of two teams. Bradshaw threw four touchdowns and 318 yards in what many call the best Super Bowl of the 70s.', 'First Super Bowl rematch'],
  ['XIV', 1979, '1980-01-20', 'Rose Bowl', 'Pasadena, CA', 'PIT', 31, 'LAR_', 19, 'Terry Bradshaw', 'QB', CBS, ['Pat Summerall', 'Tom Brookshier'], 'Up with People and the Grambling State band, "Salute to the Big Band Era"', 222, 'Pittsburgh won its fourth title in six years. The 103,985 in attendance is still the largest crowd in Super Bowl history.', 'Record 103,985 crowd'],
  ['XV', 1980, '1981-01-25', 'Louisiana Superdome', 'New Orleans, LA', 'OAK', 27, 'PHI', 10, 'Jim Plunkett', 'QB', NBC, ['Dick Enberg', 'Merlin Olsen'], 'Southern University Marching Band, with Helen O\'Connell', 275, 'The Raiders became the first wild-card team to win a Super Bowl, and Plunkett was a reclaimed castoff turned MVP.', 'First wild-card champion'],
  ['XVI', 1981, '1982-01-24', 'Pontiac Silverdome', 'Pontiac, MI', 'SF', 26, 'CIN', 21, 'Joe Montana', 'QB', CBS, ['Pat Summerall', 'John Madden'], 'Up with People, "Salute to the 1960s and Motown"', 324.3, 'Bill Walsh\'s West Coast offense won its first title. The Niners\' goal-line stand on Cincinnati is one of the great defensive plays of the era.', 'Snowed in outside the Silverdome'],
  ['XVII', 1982, '1983-01-30', 'Rose Bowl', 'Pasadena, CA', 'WSH', 27, 'MIA', 17, 'John Riggins', 'RB', NBC, ['Dick Enberg', 'Merlin Olsen'], 'Los Angeles Super Drill Team, "KaleidoSUPERscope"', 400, 'John Riggins\' 43-yard fourth-down run on 4th-and-1 won it. He finished with 166 yards in a strike-shortened season.', null],
  ['XVIII', 1983, '1984-01-22', 'Tampa Stadium', 'Tampa, FL', 'LAI', 38, 'WSH', 9, 'Marcus Allen', 'RB', CBS, ['Pat Summerall', 'John Madden'], 'Walt Disney Productions, "Salute to Hollywood\'s Movies"', 368.2, 'Allen\'s 74-yard touchdown run is still the longest in Super Bowl history. It was also the night of Apple\'s "1984" Macintosh commercial.', 'Apple "1984" ad'],
  ['XIX', 1984, '1985-01-20', 'Stanford Stadium', 'Stanford, CA', 'SF', 38, 'MIA', 16, 'Joe Montana', 'QB', ABC, ['Frank Gifford', 'Don Meredith'], 'Tops in Blue, "World of Children\'s Dreams"', 525, 'Montana outdueled Dan Marino in the first Super Bowl between two star young passers. The game fell on Inauguration Day, so President Reagan was sworn in privately the day before.', null],
  ['XX', 1985, '1986-01-26', 'Louisiana Superdome', 'New Orleans, LA', 'CHI', 46, 'NE', 10, 'Richard Dent', 'DE', NBC, ['Dick Enberg', 'Merlin Olsen'], '"Beat of the Future" (Up with People and tribute shows)', 550, 'The \'85 Bears with the Super Bowl Shuffle crushed New England. Their 36-point margin was the biggest in the game until XXIV.', null],
  ['XXI', 1986, '1987-01-25', 'Rose Bowl', 'Pasadena, CA', 'NYG', 39, 'DEN', 20, 'Phil Simms', 'QB', CBS, ['Pat Summerall', 'John Madden'], '"Salute to Hollywood\'s 100th Anniversary"', 600, 'Phil Simms completed 22 of 25 passes (88%), still the best completion rate in a Super Bowl. Giants coach Bill Parcells got the Gatorade bath.', 'Simms 88% completions'],
  ['XXII', 1987, '1988-01-31', 'Jack Murphy Stadium', 'San Diego, CA', 'WSH', 42, 'DEN', 10, 'Doug Williams', 'QB', ABC, ['Al Michaels', 'Frank Gifford', 'Dan Dierdorf'], 'Chubby Checker and the Rockettes, "Salute to 1940s Radio City Music Hall"', 645, 'Washington scored 35 points in the second quarter, still a record for any quarter. Doug Williams was the first Black quarterback to start and win a Super Bowl.', '35-point quarter'],
  ['XXIII', 1988, '1989-01-22', 'Joe Robbie Stadium', 'Miami, FL', 'SF', 20, 'CIN', 16, 'Jerry Rice', 'WR', NBC, ['Dick Enberg', 'Merlin Olsen'], '"Be Bop Bamboozled in 3-D" with Elvis Presto', 675, 'Joe Montana\'s 92-yard drive, capped by a John Taylor touchdown with 34 seconds left, beat Cincinnati. Rice had 11 catches for 215 yards.', null],
  ['XXIV', 1989, '1990-01-28', 'Louisiana Superdome', 'New Orleans, LA', 'SF', 55, 'DEN', 10, 'Joe Montana', 'QB', CBS, ['Pat Summerall', 'John Madden'], '"Salute to New Orleans" with Pete Fountain and Doc Severinsen, plus a 40th-anniversary Peanuts tribute', 700, 'The most lopsided Super Bowl ever: 55-10. Montana threw five touchdowns, a record, and won his third MVP.', 'Largest margin: 45 points'],
  ['XXV', 1990, '1991-01-27', 'Tampa Stadium', 'Tampa, FL', 'NYG', 20, 'BUF', 19, 'Ottis Anderson', 'RB', ABC, ['Al Michaels', 'Frank Gifford', 'Dan Dierdorf'], 'New Kids on the Block, "A Small World Salute to 25 Years of the Super Bowl"', 800, 'Scott Norwood\'s 47-yard kick sailed wide right as time expired. Whitney Houston\'s anthem, delivered during the Gulf War, became a Billboard hit.', 'Wide right'],
  ['XXVI', 1991, '1992-01-26', 'Hubert H. Humphrey Metrodome', 'Minneapolis, MN', 'WSH', 37, 'BUF', 24, 'Mark Rypien', 'QB', CBS, ['Pat Summerall', 'John Madden'], '"Winter Magic" with Gloria Estefan, Brian Boitano and Dorothy Hamill', 850, 'Washington\'s third title in 10 years closed a 14-2 season. Buffalo lost its second straight.', null],
  ['XXVII', 1992, '1993-01-31', 'Rose Bowl', 'Pasadena, CA', 'DAL', 52, 'BUF', 17, 'Troy Aikman', 'QB', NBC, ['Dick Enberg', 'Bob Trumpy'], 'Michael Jackson', 850, 'Dallas forced a record nine turnovers. Leon Lett\'s fumble-return showboating was stripped by Don Beebe just short of the goal line. Jackson\'s show lifted halftime into a headline act.', 'Michael Jackson halftime'],
  ['XXVIII', 1993, '1994-01-30', 'Georgia Dome', 'Atlanta, GA', 'DAL', 30, 'BUF', 13, 'Emmitt Smith', 'RB', NBC, ['Dick Enberg', 'Bob Trumpy'], '"Rockin\' Country Sunday" with Clint Black, Tanya Tucker, Travis Tritt and The Judds', 900, 'A rematch of XXVII that Dallas won again. Buffalo became the only team to lose four straight Super Bowls.', 'Bills lose 4th straight'],
  ['XXIX', 1994, '1995-01-29', 'Joe Robbie Stadium', 'Miami, FL', 'SF', 49, 'SD', 26, 'Steve Young', 'QB', ABC, ['Al Michaels', 'Frank Gifford', 'Dan Dierdorf'], '"Indiana Jones and the Temple of the Forbidden Eye: Live!" with Patti LaBelle, Tony Bennett, Arturo Sandoval and Miami Sound Machine', 1000, 'Steve Young threw a record six touchdown passes, and the Niners became the first franchise with five titles.', 'Record 6 TD passes'],
  ['XXX', 1995, '1996-01-28', 'Sun Devil Stadium', 'Tempe, AZ', 'DAL', 27, 'PIT', 17, 'Larry Brown', 'CB', NBC, ['Dick Enberg', 'Phil Simms', 'Paul Maguire'], 'Diana Ross', 1085, 'Cornerback Larry Brown\'s two interceptions off Neil O\'Donnell won him MVP, and Dallas passed the Steelers and Niners with a fifth championship.', null],
  ['XXXI', 1996, '1997-01-26', 'Louisiana Superdome', 'New Orleans, LA', 'GB', 35, 'NE', 21, 'Desmond Howard', 'KR/PR', FOX, ['Pat Summerall', 'John Madden'], 'James Brown, ZZ Top and the Blues Brothers', 1200, 'Desmond Howard\'s 99-yard kickoff return touchdown broke New England\'s comeback. He is the only special-teams player ever named MVP.', 'Only special teams MVP'],
  ['XXXII', 1997, '1998-01-25', 'Qualcomm Stadium', 'San Diego, CA', 'DEN', 31, 'GB', 24, 'Terrell Davis', 'RB', ABC, ['Al Michaels', 'Dan Dierdorf'], 'Motown\'s 40th anniversary with Boyz II Men, Smokey Robinson, Queen Latifah, Martha Reeves and The Temptations', 1300, 'John Elway finally won one, helicoptering through the air on a first down. Terrell Davis ran for three scores while fighting a migraine.', 'AFC ended 13-year losing streak'],
  ['XXXIII', 1998, '1999-01-31', 'Pro Player Stadium', 'Miami Gardens, FL', 'DEN', 34, 'ATL', 19, 'John Elway', 'QB', FOX, ['Pat Summerall', 'John Madden'], '"Soul, Salsa and Swing" with Savion Glover, Gloria Estefan, Stevie Wonder and Big Bad Voodoo Daddy', 1600, 'Elway retired as a champion in his final game. He passed for 336 yards, rushed for a touchdown, and walked off as MVP.', 'Elway\'s last game'],
  ['XXXIV', 1999, '2000-01-30', 'Georgia Dome', 'Atlanta, GA', 'STL', 23, 'TEN', 16, 'Kurt Warner', 'QB', ABC, ['Al Michaels', 'Dan Fouts', 'Boomer Esiason'], '"Tapestry of Nations" with Phil Collins, Christina Aguilera, Enrique Iglesias, Toni Braxton and Tony Bennett', 2200, 'The Greatest Show on Turf won on Mike Jones\' tackle of Kevin Dyson at the 1-yard line, one yard from overtime, as time ran out.', 'One yard short'],
  ['XXXV', 2000, '2001-01-28', 'Raymond James Stadium', 'Tampa, FL', 'BAL', 34, 'NYG', 7, 'Ray Lewis', 'LB', CBS, ['Greg Gumbel', 'Phil Simms'], 'Aerosmith, NSYNC, Britney Spears, Mary J. Blige and Nelly', 2200, 'Baltimore\'s defense posted the Giants\' only points on a kickoff return and allowed just 152 yards. Ray Lewis was the first linebacker named MVP since Howley.', 'Dominant D'],
  ['XXXVI', 2001, '2002-02-03', 'Louisiana Superdome', 'New Orleans, LA', 'NE', 20, 'STL', 17, 'Tom Brady', 'QB', FOX, ['Pat Summerall', 'John Madden'], 'U2', 1900, 'The start of the dynasty: a 17-point underdog, Brady led a late drive and Adam Vinatieri\'s 48-yarder won it as time expired. U2\'s tribute to 9/11 victims is a halftime classic.', '48-yard walk-off'],
  ['XXXVII', 2002, '2003-01-26', 'Qualcomm Stadium', 'San Diego, CA', 'TB', 48, 'OAK', 21, 'Dexter Jackson', 'S', ABC, ['Al Michaels', 'John Madden'], 'Shania Twain, No Doubt and Sting', 2100, 'Tampa picked off Rich Gannon five times (three returned for touchdowns) against the team that had fired Jon Gruden, now coaching the Bucs.', 'Gruden vs. his old team'],
  ['XXXVIII', 2003, '2004-02-01', 'Reliant Stadium', 'Houston, TX', 'NE', 32, 'CAR', 29, 'Tom Brady', 'QB', CBS, ['Greg Gumbel', 'Phil Simms'], 'Janet Jackson, Justin Timberlake, P. Diddy, Nelly and Kid Rock', 2300, 'Brady led another last-minute drive and Vinatieri won it with a 41-yarder at the gun. Halftime was marred by the infamous wardrobe malfunction that changed live TV.', 'Wardrobe malfunction'],
  ['XXXIX', 2004, '2005-02-06', 'Alltel Stadium', 'Jacksonville, FL', 'NE', 24, 'PHI', 21, 'Deion Branch', 'WR', FOX, ['Joe Buck', 'Troy Aikman'], 'Paul McCartney', 2400, 'New England became the third team to win three Super Bowls in four seasons. Branch tied the record with 11 catches, and McCartney\'s show reset halftime after the controversy.', null],
  ['XL', 2005, '2006-02-05', 'Ford Field', 'Detroit, MI', 'PIT', 21, 'SEA', 10, 'Hines Ward', 'WR', ABC, ['Al Michaels', 'John Madden'], 'The Rolling Stones', 2500, 'The Steelers became the first #6 seed to win it all. Willie Parker\'s 75-yard touchdown run and Antwaan Randle El\'s TD pass to Ward sealed Bill Cowher\'s only title.', 'First #6 seed champion'],
  ['XLI', 2006, '2007-02-04', 'Dolphin Stadium', 'Miami Gardens, FL', 'IND', 29, 'CHI', 17, 'Peyton Manning', 'QB', CBS, ['Jim Nantz', 'Phil Simms'], 'Prince', 2600, 'Played in a downpour, with Devin Hester returning the opening kickoff for a touchdown. Prince\'s rain-soaked "Purple Rain" is often rated the best halftime show.', 'Rain; Prince'],
  ['XLII', 2007, '2008-02-03', 'University of Phoenix Stadium', 'Glendale, AZ', 'NYG', 17, 'NE', 14, 'Eli Manning', 'QB', FOX, ['Joe Buck', 'Troy Aikman'], 'Tom Petty & the Heartbreakers', 2700, 'The Giants ended New England\'s bid for a 19-0 season. The David Tyree helmet catch set up Plaxico Burress\' winning touchdown with 35 seconds left.', 'Helmet catch'],
  ['XLIII', 2008, '2009-02-01', 'Raymond James Stadium', 'Tampa, FL', 'PIT', 27, 'ARI', 23, 'Santonio Holmes', 'WR', NBC, ['Al Michaels', 'John Madden'], 'Bruce Springsteen and the E Street Band', 3000, 'James Harrison\'s 100-yard interception return was the longest play in Super Bowl history, and Holmes\' toe-tap touchdown with 35 seconds left won it for a record sixth Steelers title.', '100-yard pick-six'],
  ['XLIV', 2009, '2010-02-07', 'Sun Life Stadium', 'Miami Gardens, FL', 'NO', 31, 'IND', 17, 'Drew Brees', 'QB', CBS, ['Jim Nantz', 'Phil Simms'], 'The Who', 2950, 'The Saints\' surprise onside kick to open the second half ("Ambush") swung the game. The Saints won their first title five years after Hurricane Katrina.', 'Ambush onside kick'],
  ['XLV', 2010, '2011-02-06', 'Cowboys Stadium', 'Arlington, TX', 'GB', 31, 'PIT', 25, 'Aaron Rodgers', 'QB', FOX, ['Joe Buck', 'Troy Aikman'], 'The Black Eyed Peas, with Usher and Slash', 3000, 'The sixth-seeded Packers won their fourth Lombardi Trophy, which was named after their coach. A record 103,219 packed Cowboys Stadium.', 'Record 103,219 crowd'],
  ['XLVI', 2011, '2012-02-05', 'Lucas Oil Stadium', 'Indianapolis, IN', 'NYG', 21, 'NE', 17, 'Eli Manning', 'QB', NBC, ['Al Michaels', 'Cris Collinsworth'], 'Madonna, with LMFAO, Nicki Minaj, M.I.A. and Cee Lo Green', 3500, 'A rematch of XLII. Manning hit Mario Manningham for a 38-yard sideline strike on the winning drive, and Tom Brady was called for intentional grounding in his own end zone for a safety on the first snap.', 'Rematch of XLII'],
  ['XLVII', 2012, '2013-02-03', 'Mercedes-Benz Superdome', 'New Orleans, LA', 'BAL', 34, 'SF', 31, 'Joe Flacco', 'QB', CBS, ['Jim Nantz', 'Phil Simms'], 'Beyoncé, with a Destiny\'s Child reunion', 3800, 'The "Harbaugh Bowl" — brother vs. brother. A 34-minute power outage halted the game, and San Francisco\'s rally from 22 down fell five yards short.', 'Blackout; Harbaugh Bowl'],
  ['XLVIII', 2013, '2014-02-02', 'MetLife Stadium', 'East Rutherford, NJ', 'SEA', 43, 'DEN', 8, 'Malcolm Smith', 'LB', FOX, ['Joe Buck', 'Troy Aikman'], 'Bruno Mars, with the Red Hot Chili Peppers', 4000, 'Seattle scored on a safety 12 seconds into the game and never trailed. The "Legion of Boom" crushed the record-setting Denver offense. The first cold-weather outdoor Super Bowl.', 'Fastest safety ever'],
  ['XLIX', 2014, '2015-02-01', 'University of Phoenix Stadium', 'Glendale, AZ', 'NE', 28, 'SEA', 24, 'Tom Brady', 'QB', NBC, ['Al Michaels', 'Cris Collinsworth'], 'Katy Perry, with Lenny Kravitz and Missy Elliott', 4500, 'Seattle was on the one-yard line, and instead of handing off to Marshawn Lynch, Russell Wilson threw and Malcolm Butler intercepted it with 20 seconds left.', 'The Butler interception'],
  ['50', 2015, '2016-02-07', 'Levi\'s Stadium', 'Santa Clara, CA', 'DEN', 24, 'CAR', 10, 'Von Miller', 'LB', CBS, ['Jim Nantz', 'Phil Simms'], 'Coldplay, with Beyoncé and Bruno Mars', 5000, 'Denver\'s defense sacked Cam Newton six times and forced four turnovers. Peyton Manning rode off after his second ring. It is the only Super Bowl to use Arabic rather than Roman numerals.', 'Not "L"'],
  ['LI', 2016, '2017-02-05', 'NRG Stadium', 'Houston, TX', 'NE', 34, 'ATL', 28, 'Tom Brady', 'QB', FOX, ['Joe Buck', 'Troy Aikman'], 'Lady Gaga', 5000, 'New England erased a 28-3 deficit in the third quarter and won in the first overtime in Super Bowl history, with James White\'s two-yard run.', '28-3 comeback; first overtime'],
  ['LII', 2017, '2018-02-04', 'U.S. Bank Stadium', 'Minneapolis, MN', 'PHI', 41, 'NE', 33, 'Nick Foles', 'QB', NBC, ['Al Michaels', 'Cris Collinsworth'], 'Justin Timberlake', 5000, 'The backup quarterback beat Brady. "Philly Special," a fourth-down trick play just before the half, was the signature. The 74 combined points and 1,151 yards were records.', 'Philly Special'],
  ['LIII', 2018, '2019-02-03', 'Mercedes-Benz Stadium', 'Atlanta, GA', 'NE', 13, 'RAMS', 3, 'Julian Edelman', 'WR', CBS, ['Jim Nantz', 'Tony Romo'], 'Maroon 5, with Travis Scott and Big Boi', 5250, 'The lowest-scoring Super Bowl ever (16 points). Sean McVay\'s offense was held to a field goal as New England won its sixth championship, tying Pittsburgh.', 'Lowest-scoring Super Bowl'],
  ['LIV', 2019, '2020-02-02', 'Hard Rock Stadium', 'Miami Gardens, FL', 'KC', 31, 'SF', 20, 'Patrick Mahomes', 'QB', FOX, ['Joe Buck', 'Troy Aikman'], 'Shakira and Jennifer Lopez, with Bad Bunny and J Balvin', 5600, 'Kansas City trailed 20-10 in the fourth quarter and scored 21 unanswered, its first title in 50 years. Andy Reid finally won one.', '50-year drought ends'],
  ['LV', 2020, '2021-02-07', 'Raymond James Stadium', 'Tampa, FL', 'TB', 31, 'KC', 9, 'Tom Brady', 'QB', CBS, ['Jim Nantz', 'Tony Romo'], 'The Weeknd', 5500, 'Brady won his seventh ring and the Buccaneers became the first team to play a Super Bowl in their home stadium. Played before a COVID-limited crowd of about 25,000.', 'Home-field Super Bowl'],
  ['LVI', 2021, '2022-02-13', 'SoFi Stadium', 'Inglewood, CA', 'RAMS', 23, 'CIN', 20, 'Cooper Kupp', 'WR', NBC, ['Al Michaels', 'Cris Collinsworth'], 'Dr. Dre, Snoop Dogg, Eminem, Mary J. Blige, Kendrick Lamar and 50 Cent', 6500, 'The Rams won at home when Matthew Stafford hit Kupp for the winning touchdown with 1:25 left. Aaron Donald\'s pressure on the final down sealed it.', 'Home-field win'],
  ['LVII', 2022, '2023-02-12', 'State Farm Stadium', 'Glendale, AZ', 'KC', 38, 'PHI', 35, 'Patrick Mahomes', 'QB', FOX, ['Kevin Burkhardt', 'Greg Olsen'], 'Rihanna', 7000, 'A game of firsts: it was the first matchup of two Black starting quarterbacks and the "Kelce Bowl," with brothers Travis and Jason on opposite sidelines. Mahomes won it on a hobbled ankle, and Harrison Butker kicked the winner as time ran down.', 'Kelce Bowl'],
  ['LVIII', 2023, '2024-02-11', 'Allegiant Stadium', 'Paradise, NV', 'KC', 25, 'SF', 22, 'Patrick Mahomes', 'QB', CBS, ['Jim Nantz', 'Tony Romo'], 'Usher, with Alicia Keys, Lil Jon, Ludacris and H.E.R.', 7000, 'The first Super Bowl in Las Vegas also went to overtime. Mahomes hit Mecole Hardman for the winning touchdown, and Kansas City became the first back-to-back champion in the Super Bowl era since New England.', 'OT; back-to-back'],
  ['LIX', 2024, '2025-02-09', 'Caesars Superdome', 'New Orleans, LA', 'PHI', 40, 'KC', 22, 'Jalen Hurts', 'QB', FOX, ['Kevin Burkhardt', 'Tom Brady'], 'Kendrick Lamar, with SZA and Samuel L. Jackson', 8000, 'Philadelphia\'s defense dominated, swarming Mahomes and scoring a pick-six, and ended Kansas City\'s three-peat bid. The Eagles led 24-0 at halftime.', 'Stopped the three-peat'],
  ['LX', 2025, '2026-02-08', 'Levi\'s Stadium', 'Santa Clara, CA', 'SEA', 29, 'NE', 13, 'Kenneth Walker III', 'RB', NBC, ['Mike Tirico', 'Cris Collinsworth'], 'Bad Bunny', 8000, 'Seattle won its second title, a dozen years after XLVIII, with Walker taking MVP. The 30-second ad rate was reported at roughly $8 million, with some reports higher.', 'Ad rate approximate'],
]

function team(code) {
  const [logo, name] = T[code]
  return { logo: `https://a.espncdn.com/i/teamlogos/nfl/500/${logo}.png`, name }
}

// AFC (AFL before the merger) franchises, by the codes above. The designated
// home team alternates: the AFC/AFL team in even-numbered Super Bowls, the
// NFC/NFL team in odd-numbered ones.
const AFC = new Set(['KC', 'OAK', 'NYJ', 'IND', 'MIA', 'PIT', 'DEN', 'DENV', 'CIN', 'LAI', 'NE', 'BUF', 'SD', 'TEN', 'BAL'])

export const SUPER_BOWL_LIST = ROWS.map(
  ([numeral, season, date, stadium, city, w, ws, l, ls, mvp, pos, network, call, halftime, ad, story, extra], i) => {
    const winner = { ...team(w), score: ws, won: true }
    const loser = { ...team(l), score: ls }
    const winnerHome = AFC.has(w) === ((i + 1) % 2 === 0)
    return {
      n: i + 1,
      numeral,
      season,
      date,
      stadium,
      city,
      winner,
      loser,
      // Listing order: away team first, designated home team second.
      away: winnerHome ? loser : winner,
      home: winnerHome ? winner : loser,
      margin: ws - ls,
      total: ws + ls,
      mvp,
      mvpPos: pos,
      network,
      call,
      halftime,
      ad,
      story,
      extra,
      wiki: `Super Bowl ${numeral === '50' ? '50' : numeral}`,
    }
  },
)

export const sbByNumeral = (n) => SUPER_BOWL_LIST.find((s) => s.numeral === n)

export const formatAd = (k) => (k >= 1000 ? `$${(k / 1000).toFixed(k % 1000 ? 2 : 0).replace(/0$/, '')}M` : `$${k}K`)

const fmtDate = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
export { fmtDate }

/** Franchise title counts for the "By team" board. */
export function titlesByTeam() {
  const map = new Map()
  for (const s of SUPER_BOWL_LIST) {
    const key = s.winner.logo
    const e = map.get(key) ?? { logo: s.winner.logo, name: s.winner.name, titles: [], losses: 0 }
    e.titles.push(s.numeral)
    map.set(key, e)
  }
  for (const s of SUPER_BOWL_LIST) {
    const e = map.get(s.loser.logo)
    if (e) e.losses++
    else map.set(s.loser.logo, { logo: s.loser.logo, name: s.loser.name, titles: [], losses: 1 })
  }
  return [...map.values()].sort((a, b) => b.titles.length - a.titles.length || b.losses - a.losses)
}
