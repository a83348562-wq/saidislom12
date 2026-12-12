// name, maker, price, max m/s, accel, stall m/s, seats, fuel kg, range km, size, kind
const AC=`Cessna 172|Cessna|0|80|4.5|25|3|150|1200|1|p
Beechcraft King Air|Beechcraft|60000|150|5.5|42|9|1700|3300|1.3|p
Learjet 75|Bombardier|120000|230|8|55|9|2800|3800|1.4|p
Airbus A320|Airbus|250000|240|6|62|180|19000|6100|2.2|p
Airbus A321|Airbus|290000|240|5.8|65|220|23000|7400|2.4|p
Airbus A330|Airbus|450000|245|5.6|66|290|78000|11700|2.9|p
Airbus A350|Airbus|600000|255|6|65|350|110000|15000|3|p
Airbus A380|Airbus|900000|255|5|70|555|250000|15000|3.8|p
Boeing 737|Boeing|240000|235|6|62|175|21000|5700|2.2|p
Boeing 747|Boeing|700000|260|5.2|72|410|175000|13500|3.5|p
Boeing 767|Boeing|380000|240|5.7|66|260|73000|11000|2.7|p
Boeing 777|Boeing|580000|255|5.8|68|390|140000|14000|3.2|p
Boeing 787|Boeing|560000|255|6.1|64|300|101000|14000|2.9|p
Boeing 747 Cargo|Boeing|650000|255|5|74|2|175000|8200|3.5|c
Boeing 777F|Boeing|570000|250|5.6|70|2|145000|9000|3.2|c
Airbus A330F|Airbus|430000|240|5.4|67|2|78000|7400|2.9|c
Transport Aircraft|Generic|200000|180|5|48|90|30000|5000|2.4|c
Rescue Aircraft|Generic|150000|160|5.5|40|20|5000|3000|1.6|p
Firefighting Aircraft|Generic|180000|150|5.5|42|2|6000|2000|1.8|c`.split('\n').map(l=>{const [name,maker,price,vmax,acc,stall,seats,fuel,range,size,kind]=l.split('|');return{name,maker,price:+price,vmax:+vmax,acc:+acc,stall:+stall,seats:+seats,fuel:+fuel,range:+range,size:+size,kind}});
// code, name, city, country, lat, lon, elevation m, runways
const AP=[['TAS','Tashkent Intl','Tashkent','Uzbekistan',41.26,69.28,431,2],['IST','Istanbul Airport','Istanbul','Turkey',41.26,28.74,99,5],['DXB','Dubai Intl','Dubai','UAE',25.25,55.36,19,2],['LHR','Heathrow','London','UK',51.47,-.45,25,2],['CDG','Charles de Gaulle','Paris','France',49.0,2.55,119,4],['JFK','John F. Kennedy','New York','USA',40.64,-73.78,4,4],['HND','Haneda','Tokyo','Japan',35.55,139.78,6,4],['SIN','Changi','Singapore','Singapore',1.36,103.99,7,3],['FRA','Frankfurt','Frankfurt','Germany',50.04,8.56,111,4],['ICN','Incheon','Seoul','South Korea',37.46,126.44,7,4],['DOH','Hamad','Doha','Qatar',25.27,51.61,4,2],['ALA','Almaty Intl','Almaty','Kazakhstan',43.35,77.04,681,2]].map(([code,name,city,country,lat,lon,elev,rw])=>({code,name,city,country,lat,lon,elev,rw}));
function km(a,b){const r=Math.PI/180,h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;return Math.round(12742*Math.asin(Math.sqrt(h)))}
