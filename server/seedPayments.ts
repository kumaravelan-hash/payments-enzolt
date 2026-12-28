import type mysql from 'mysql2/promise';

// Tuple: [vendorName, invoiceNumber, invoiceDate, amount, paymentText, rtgsDate, referenceNumber]
const EXCEL_PAYMENTS: Array<[string, string, string, number, string, string, string]> = [
  ['Tefiti Innovations', '#TIPL242537', '23.10.2024', 180658.00, '', '', ''],
  ['Tefiti Innovations', '#TIPL242512', '11.07.2024', 200600.00, '', '', ''],
  ['Corpseed ITES Pvt Ltd', '#ESTD07322', '07.10.2024', 7080.00, '', '', ''],
  ['Corpseed ITES Pvt Ltd', '#ESTD07323', '07.10.2024', 9440.00, '', '', ''],
  ['Corpseed ITES Pvt Ltd', '#ESTD07324', '07.10.2024', 11800.00, '', '', ''],
  ['Corpseed ITES Pvt Ltd', '#ESTD07325', '07.10.2024', 8850.00, '', '', ''],
  ['Corpseed ITES Pvt Ltd', '#ESTD07326', '07.10.2024', 14160.00, '', '', ''],
  ['Corpseed ITES Pvt Ltd', '#UNBL012070', '07.10.2024', 8260.00, '', '', ''],
  ['Dio Studio', '002174', '02.11.2024', 2006.00, 'RTGS Done', '02.11.2024', ''],
  ['WINGS', 'TIPL242537', '23.10.2024', 180658.00, '', '', ''],
  ['VVk Industries Pvt Ltd', 'INV-VVK-24250178', '04.11.2024', 15000000.00, '', '', ''],
  ['Hicotonics Devices Pvt Ltd', '24512749', '03.01.2025', 3658.00, '', '', ''],
  ['Nanoedge Semiconductors', 'NSQ/24-25/006', '06.02.2025', 66080.00, 'paid', '', ''],
  ['Katworks Engineering Tech', 'PI-32', '20.12.2024', 1652000.00, 'Payment Done', '', ''],
  ['Katworks Engineering Tech', 'PI-22', '01.06.2024', 1758200.00, 'Payment Done', '', ''],
  ['Aimtron Electronics limited', '11822', '20.12.2024', 751011.00, 'Payment Done', '', ''],
  ['Aimtron Electronics limited', '11828', '23.12.2024', 2006000.00, 'Payment Done', '', ''],
  ['Aimtron Electronics limited', '11695', '09.04.2024', 1121000.00, 'Payment Done', '', ''],
  ['Aimtron Electronics limited', '12109', '08.07.2025', 427844.05, 'Payment Done', '', ''],
  ['WINGS', 'TIPL242512', '11.07.2024', 200600.00, '', '', ''],
  ['Salzer Electronics Limited', 'U2/2425/34644', '20.02.2025', 67890.00, '', '', ''],
  ['Higgs Boson Systems Pvt Ltd', 'GST-28/2024-2025', '27.02.2025', 7611000.00, '', '', ''],
  ['Talema Electronic (India) Pvt Ltd', '447/24-25', '25.02.2025', 8455.50, 'RTGS Done', '04.03.2025', '393342923'],
  ['Hicotonics Devices Pvt Ltd', '24515147', '20.02.2025', 10030.00, 'paid', '', ''],
  ['Pran Electronics Pvt ltd', '1061', '14.02.2025', 3162.00, 'RTGS Done', '11.02.2025', '454533784'],
  ['Hicotonics Devices Pvt Ltd', '24001105', '03.02.2025', 0.00, '', '', ''],
  ['Teez Totaller', '221', '24.01.2025', 8820.00, 'paid', '', ''],
  ['HD Sheet Metal Works', '1172', '06.01.2025', 194523.00, '', '', ''],
  ['Siddhi brass Industries', '83/2024-2025', '08.03.2025', 78429.00, 'RTGS Done', '17.04.2025', '016113541'],
  ['Computer Planet', 'CP25-26/122', '08.04.2025', 3750.00, 'RTGS Done', '17.04.2025', '016225718'],
  ['Computer Planet', 'CP25-26/40', '03.04.2025', 31850.00, 'RTGS Done', '17.04.2025', '016225718'],
  ['DHL Express', 'BLR306038', '12.04.2025', 3658.00, 'Cash Paid', '', 'Inbound Charges'],
  ['DHL Express', 'BLR355264', '27.05.2025', 45046.00, 'Paid', '', 'Inbound Charges'],
  ['DHL Express', 'TNSIR00473307', '31.05.2025', 4596.46, 'RTGS DONE', '03.07.2025', '392298478'],
  ['DHL Express', 'TNSIR00474395', '06.06.2025', 54113.72, 'RTGS DONE', '03.07.2025', '392298478'],
  ['COMPUTER PLANET', 'CP25-26/1409', '03.07.2025', 103500.00, 'RTGS DONE', '09.07.2025', '205274233'],
  ['MADRAS HARDWARES STORES', '25260718', '15.07.2025', 236.00, 'Cash Paid', '', ''],
  ['MADRAS HARDWARES STORES', '25260717', '15.07.2025', 5664.00, 'RTGS DONE', '15.07.2025', ''],
  ['BEST INDUSTRIAL ENTERPRISES', '12414', '15.07.2025', 28202.00, 'RTGS DONE', '15.07.2025', ''],
  ['Hicotonics Devices Pvt Ltd', '25502530', '23.05.2025', 243599.00, '', '', ''],
  ['Prolyx Microelectronics private limited', '25-26/052', '17.06.2025', 854571.98, 'paid', '', ''],
  ['Globe engineering Solutions Pvt.Ltd', 'GST/0787/25-26', '05.06.2025', 40357.00, 'RTGS DONE', '05.06.2025', '200955367'],
  ['Auclet Hardware Private Limited', 'INV-8078', '04.06.2025', 106200.00, 'paid', '', ''],
  ['E- Waste Technology And Management P.Ltd', '111', '20.05.2025', 29500.00, 'RTGS DONE', '20.05.2025', '135263741'],
  ['VENUS PRECISION ENGINEERING', 'VENUS/349/25-26', '01.07.2025', 67496.00, 'Payment Done', '', ''],
  ['VENUS PRECISION ENGINEERING', 'VENUS/352/25-26', '04.07.2025', 38099.84, 'Payment Done', '', ''],
  ['VENUS PRECISION ENGINEERING', 'VENUS/350/25-27', '01.07.2025', 4189.00, 'Payment Done', '', ''],
  ['VENUS PRECISION ENGINEERING', 'VENUS/346/25-28', '28.06.2025', 24933.64, 'Payment Done', '', ''],
  ['VENUS PRECISION ENGINEERING', 'VENUS/347/25-29', '28.06.2025', 4189.00, 'Payment Done', '', ''],
  ['RIMEX METAL INDIA', 'RMI/25-26/139', '26.06.2025', 215149.00, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['AMUSE', 'INVO276', '06.05.2025', 39568.70, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['AMUSE', 'INVO387', '19.05.2025', 56206.00, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['AMUSE', 'INVO388', '19.06.2025', 5422.10, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['AIMTRON', 'TI00157/25-26', '13.06.2025', 2006000.00, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['AIMTRON', 'PSD00166/25-26', '13.06.2025', 767000.00, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['Hicotronics Devices Pvt Ltd', '242512749', '03.01.2025', 3658.00, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['Hicotronics Devices Pvt Ltd', '25502530', '23.05.2025', 243599.00, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['Bharat Traders', 'BT/1321/25-26', '22.07.2025', 5421.00, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['Bharat Traders', 'BT/1457/25-26', '31.07.2025', 472.00, 'Cash Paid', '31.07.2025', ''],
  ['Quality Pack', 'Proforma Invoice', '08.07.2025', 40356.00, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['Katworks Engineering Tech', 'D15/25-26', '15.07.2025', 2666800.00, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['Katworks Engineering Tech', 'D14/25-26', '14.07.2025', 1652000.00, 'Payment Done', '', 'Request Letter Raised in Bank'],
  ['Katworks Engineering Tech', 'D17/25-26', '26.07.2025', 59000.00, 'Payment Done', '', ''],
  ['Estec Systems & Solutions', '00037', '31.07.2025', 21594.00, 'RTGS Done', '08.08.2025', '579613199'],
  ['Saravanavel Enterprises', '158', '06.08.2025', 18738.00, 'RTGS Done', '13.08.2025', '411614449'],
  ['Bharat Traders', 'BT/1547/25-26', '07.08.2025', 9818.00, 'Neft Paid', '07.08.2025', ''],
  ['Sun Ploymers', 'SP/PI-031/25-26', '08.08.2025', 47790.00, 'RTGS Done', '08.08.2025', '579266325'],
  ['Fastener Tech Engineering', '443', '11.08.2025', 602.00, 'Cash Paid', '11.08.2025', ''],
  ['ALAMDAR TRADERS', 'ATBZR/2299/25-26', '19.07.2025', 26751.00, 'RTGS Done', '13.08.2025', '351710135'],
  ['Computer Planet', 'CP25-26/2057', '09.08.2025', 7450.00, 'RTGS Done', '13.08.2025', '351830286'],
  ['Best Industrial Enterprises', '12568', '12.08.2025', 9735.00, 'RTGS Done', '13.08.2025', '352148059'],
  ['Computer Planet', 'CP25-26/2088', '12.08.2025', 7700.00, 'RTGS Done', '13.08.2025', '351830286'],
  ['Alamdar Traders', 'ATBZR/3016/25-26', '19.08.2025', 4673.00, 'RTGS Done', '21.08.2025', '442273810'],
  ['Alamdar Traders', 'ATBZR/3034/25-26', '20.08.2025', 2921.00, 'RTGS Done', '21.08.2025', '442273810'],
  ['Sai Technoplas', '2025-26-GST/043', '20.08.2025', 20898.00, 'RTGS Done', '21.08.2025', '442936504'],
  ['International Surgical Equipment Co', 'ISEC/25-26/06592', '22.08.2025', 350.00, 'Cash Paid', '22.08.2025', ''],
  ['International Surgical Equipment Co', 'ISEC/25-26/06594', '22.08.2025', 1428.00, 'Cash Paid', '22.08.2025', ''],
  ['Semicon Solar Private Limited', 'SSCH/0057/25-26', '10.09.2025', 9582.00, 'RTGS Done', '10.09.2025', '415931312'],
  ['The Sign print technologies', '1841', '08.09.2025', 12980.00, 'RTGS Done', '09.09.2025', ''],
  ['The Sign print technologies', '1963', '22.09.2025', 15340.00, 'RTGS Done', '23.09.2025', '315120926'],
  ['The Sign print technologies', '1714', '26.08.2025', 944.00, 'Cash Paid', '26.08.2025', ''],
  ['Alamdar Traders', 'ATBZR/3293/25-26', '08.09.2025', 2596.00, 'RTGS Done', '24.09.2025', '347501273'],
  ['Computer Planet', 'CP25-26/2222', '21.08.2025', 52550.00, 'RTGS Done', '20.09.2025', 'SBIN525263882300'],
  ['Computer Planet', 'CP25-26/2253', '23.08.2025', 1900.00, 'RTGS Done', '20.09.2025', 'SBIN525263882300'],
  ['Computer Planet', 'CP-25-26/2263', '23.08.2025', 1000.00, 'RTGS Done', '20.09.2025', 'SBIN525263882300'],
  ['RPK Green Trading', '329', '11.09.2025', 3408.00, 'Cash Paid', '11.09.2025', ''],
  ['The Sign Print technologies', '2054', '30.09.2025', 10384.00, 'RTGS Done', '04.10.2025', '350314546'],
  ['Saravanavel Enterprises', '178', '06.10.2025', 20501.00, '', '', ''],
  ['Alamdar Traders', 'ATBZR/4058/25-26', '15.10.2025', 3098.00, '', '', ''],
  ['The Sign print Technologies', '2188', '13.10.2025', 29618.00, 'RTGS Done', '16.10.2025', ''],
  ['DHL', 'TNSIR00479756', '27.06.2025', 93503.20, '', '', ''],
  ['HD Sheet Metal Works', 'HD/25-26/275', '02.09.2025', 139594.00, '', '', 'Request Letter Raised'],
  ['HD Sheet Metal Works', 'HD/25-26/301', '16.09.2025', 169802.00, '', '', 'Request Letter Raised'],
  ['HD Sheet Metal Works', 'HD/25-26/320', '24.09.2025', 118755.00, '', '', 'Request Letter Raised'],
  ['HD Sheet Metal Works', 'HD/25-26/346', '07.10.2025', 315650.00, '', '', 'Request Letter Raised'],
  ['Venus precision Engineering', 'VENUS/403/25-26', '26.08.2025', 25146.74, '', '', 'Request Letter Raised'],
  ['TRRIDEV Labelss MFG Co', 'IN25260936', '26.08.2025', 24190.00, 'RTGS Done', '18.03.2026', '471963113'],
  ['Katworks Engineering Tech', 'D29/25-26', '10.10.2025', 2666800.00, 'Payment Done', '', ''],
  ['GST Payment of Sep Month', 'Due Date', '20.10.2025', 30.00, 'Payment Done', '24.11.2025', ''],
  ['Bhandari Steel Metal Enterprises', '2778/BSME/25-26', '24.11.2025', 9502.00, 'Neft Paid', '24.11.2025', '227454255'],
  ['Katworks Engineering tech', 'D17/25-26', '26.07.2025', 59000.00, 'Payment Done', '', ''],
  ['Katworks Engineering tech', 'D32/25-26', '14.11.2025', 1380600.00, 'Payment Done', '', ''],
  ['Dongguan Daly Electronics Co.Ltd', 'PI20250722', '22.07.2025', 1220549.63, 'Payment Done', '', ''],
  ['Alamdar Traders', 'ATBZR/4960/25-26', '05.12.2025', 4248.00, 'RTGS Done', '31.12.2025', '199226268'],
  ['Sunrisers Power industry', 'SPI/25-26/300', '31.12.2025', 37752.00, '', '', ''],
  ['GR Packers', '25-26/440', '08.09.2025', 98784.00, 'RTGS Done', '13.01.2026', '358282106'],
  ['GR Packers', '25-26/434', '06.09.2025', 107290.00, 'RTGS Done', '13.01.2026', '358282106'],
  ['Aerotrans', 'CIN25003516', '08.10.2025', 63720.00, 'RTGS Done', '13.01.2026', '357757108'],
  ['Blue Dart', '2025C33R00006072', '31.12.2025', 32345.47, 'RTGS Done', '13.01.2026', '358025721'],
  ['Micronix', '2526/SI/7473', '13.01.2026', 26904.00, 'RTGS Done', '13.01.2026', '358751367'],
  ['Computer Planet', 'CP25-26/4349', '12.01.2026', 70500.00, 'RTGS Done', '13.01.2026', '358991292'],
  ['Protonix', 'P2526-GIS-001115', '14.01.2026', 5015.00, 'RTGS Done', '13.01.2026', '375781939'],
  ['Sunrises Power Industry', 'Proforma Inv', '10.01.2026', 19357.00, 'RTGS Done', '13.01.2026', '375894605'],
  ['Shop Rent', 'RENT-JAN-2026', '01.01.2026', 20000.00, '', '', ''],
  ['Dongguan Daly Electronics Co., Ltd', 'Pro.Inv.PI20260127', '27.01.2026', 480.00, 'Payment paid', '27.01.2026', 'USD 480 - Paypal'],
  ['Bharat Traders', 'BT/3603/25-26', '02.02.2026', 1979.00, 'RTGS Done', '02.02.2026', '434123831'],
  ['Sunrises Power Industry', 'SPI/PI 00113', '03.02.2026', 7481.00, 'RTGS Done', '04.02.2026', '364978042'],
  ['Waran Engineering Enterprises', 'INV N/A', '04.02.2026', 50000.00, 'RTGS Done', '04.02.2026', '365199385'],
  ['Hicotronics', '25508424', '16.09.2025', 313384.00, 'RTGS Done', '18.03.2026', '378534921'],
  ['Alamdar Traders', 'ATBZR/6004/25-26', '02.02.2026', 1528.00, 'RTGS Done', '18.03.2026', '379361433'],
  ['Blue Dart', '2026133R00003978', '31.01.2026', 16981.46, 'RTGS Done', '18.03.2026', '378847915'],
  ['Blue Dart', '2026233R00008349', '28.02.2026', 14434.27, 'RTGS Done', '18.03.2026', '378847915'],
  ['Indiamart Intermesh Limited', 'INDIAMART-MAR-2026', '31.03.2026', 138376.00, 'RTGS Done', '31.03.2026', '512906148'],
  ['Dongguan Daly Electronics Co.,Ltd', 'Proforma Inv', '05.03.2026', 260.00, 'Paid', '', 'USD 260'],
  ['Alamdar', 'ATBZR/6681/25-26', '12.03.2026', 944.00, 'RTGS Done', '15.04.2026', '372401629'],
  ['Katworks', 'D17/25-26', '26.07.2025', 59000.00, 'RTGS Done', '15.04.2026', '371476972'],
  ['Variable Associates', 'Proforma Inv', '19.03.2026', 5676.00, 'RTGS Done', '15.04.2026', '372014191'],
  ['Om Electronics and Battery Pvt Ltd', 'OMEB-APR-2026-1', '15.04.2026', 19800.00, 'RTGS Done', '15.04.2026', '371027373'],
  ['AK Signs', '275', '04.05.2026', 1298.00, 'Cash Paid', '04.05.2026', 'Cash Paid'],
  ['Om Electronics and Battery Pvt Ltd', 'OMEB/0428/26-27', '25.04.2026', 24750.00, 'RTGS Done', '29.04.2026', ''],
  ['Blue Dart', '2026333R00007074', '31.03.2026', 18022.10, 'RTGS Done', '25.05.2026', '292120445'],
  ['Alamdar Traders', 'ATBZR/0658/26-27', '14.05.2026', 1475.00, 'RTGS Done', '25.05.2026', '291453939'],
  ['Meera Laser Solutions', 'B/NA', '25.05.2026', 8850.00, 'RTGS Done', '25.05.2026', '366857724'],
  ['Om Electronics and Battery Pvt Ltd', 'OMEB-MAY-2026', '30.05.2026', 25250.00, 'RTGS Done', '30.05.2026', '117228124'],
  ['Sunrises Power Industry', 'SPI-JUN-2026-1', '02.06.2026', 28497.00, 'RTGS Done', '02.06.2026', '063301307'],
  ['Eminance Electro Appliances', 'EEA-JUN-2026', '02.06.2026', 7493.00, 'RTGS Done', '02.06.2026', '062554776'],
  ['Sakthi Laser', 'SLT/3415/25-26', '26.03.2026', 5369.00, 'RTGS Done', '03.06.2026', '269378495'],
  ['Alamdar', 'ATBZR/0783/26-27', '23.05.2026', 1097.00, 'RTGS Done', '03.06.2026', '269175279'],
  ['Blue Dart', '2026433R00006896', '30.04.2026', 31233.28, 'RTGS Done', '03.06.2026', '268820902'],
  ['Trending Testing Services & Labs', 'B/NA', '03.06.2026', 35400.00, 'RTGS Done', '03.06.2026', '252554207'],
  ['Rajguru Electronics Pvt Ltd', 'B/NA', '03.06.2026', 6691.00, 'RTGS Done', '03.06.2026', '253090374'],
  ['VVK Industries', 'Bill No: 111 To 153', '15.06.2026', 431700.00, 'RTGS Done', '17.06.2026', '341984189'],
  ['Sunrises Power Industry', 'B/NA', '17.06.2026', 51838.00, 'RTGS Done', '17.06.2026', '348789217'],
  ['HD Sheet Metal', 'HD/25-26/554', '31.12.2025', 514905.00, 'Paid', '18.03.2026', '304625283 / 378693049'],
  ['Sri Meenakshi Enterprises', '342/26-27', '01.07.2026', 92342.37, 'RTGS Done', '01.07.2026', 'Paid'],
  ['Unique Mold Texture', 'B/NA', '02.07.2026', 35518.00, 'RTGS Done', '02.07.2026', '267686017'],
  ['Sunrises Power Industry', 'SPI-JUL-2026-1', '09.07.2026', 80000.00, 'RTGS Done', '09.07.2026', '185474883'],
  ['Vishwanath Insta Influencer', 'INF-JUL-2026', '09.07.2026', 9000.00, 'RTGS Done', '09.07.2026', '185912638'],
  ['Om Electronics', 'OMEB/2121/26-27', '13.07.2026', 30700.00, 'RTGS Done', '13.07.2026', '363661309'],
  ['Om Electronics', 'OMEB-JUL-2026-1', '15.07.2026', 7300.00, 'RTGS Done', '15.07.2026', '364171950'],
  ['Blue Dart', '2026533R00004730', '31.05.2026', 37348.67, 'RTGS Done', '18.07.2026', ''],
  ['Blue Dart', '2026633R00004961', '30.06.2026', 31746.30, 'RTGS Done', '18.07.2026', ''],
  ['Renhotec Group Limited', 'Proforma Invoice', '23.06.2026', 310.00, 'Payment Done', '21.07.2026', 'USD 310 - Paypal'],
  ['Vijaya Electronics', 'VE/0190/26-27', '22.07.2026', 25960.00, 'RTGS Done', '20.07.2026', '125848679'],
  ['Sunrises Power Industry', 'SPI-JUL-2026-2', '21.07.2026', 51401.00, 'RTGS Done', '21.07.2026', '126382847'],
  ['Om Electronics', 'OMEB-JUL-2026-2', '21.07.2026', 30700.00, 'RTGS Done', '21.07.2026', '127805271'],
  ['Ottonemech Pvt Ltd', 'OTTO-JUL-2026', '21.07.2026', 9676.00, 'RTGS Done', '21.07.2026', '127434596'],
  ['Om Electronics', 'OMEB-JUL-2026-3', '22.07.2026', 28800.00, 'RTGS Done', '22.07.2026', '289042487'],
  ['Vishnu Construction Lokesh', 'B/NA', '25.07.2026', 156430.00, 'RTGS Done', '25.07.2026', '246274514'],
  ['Om Electronics', 'Quote', '28.07.2026', 30700.00, 'RTGS Done', '28.07.2026', '190101588'],
  ['Naresh M Influencer', 'B/NA', '28.07.2026', 5000.00, 'RTGS Done', '28.07.2026', '189411762'],
  ['Priyanka Influncer', 'B/NA', '28.07.2026', 10000.00, 'RTGS Done', '28.07.2026', '188986530'],
  ['Xtream Batteries', 'Proforma Invoice', '28.07.2026', 31400.00, 'RTGS Done', '28.07.2026', '187808199'],
  ['Sakthi Printers', '525', '14.07.2026', 3600.00, 'Cash Paid', '14.07.2026', 'Cash Paid'],
  ['Dashmove Pvt Ltd', 'DM/26-27/91', '31.07.2026', 23224.00, 'RTGS Done', '11.08.2026', '214255207'],
  ['AK Signs', '1664', '11.08.2026', 1328.00, 'Cash Paid', '11.08.2026', 'Cash Paid'],
  ['Mukesh Insta Influencer', 'INF-AUG-2026', '11.08.2026', 7000.00, 'RTGS Done', '11.08.2026', '214740471'],
  ['Indiamart', 'INDIAMART-AUG-2026', '11.08.2026', 76700.00, 'RTGS Done', '11.08.2026', '215504991'],
  ['Akbar - Enzolt Customer Payment refund', 'REFUND-AUG-2026', '12.08.2026', 2000.00, 'RTGS Done', '13.08.2026', '180306388'],
  ['OCTA Blinds', 'OCTA-AUG-2026', '05.08.2026', 13594.92, 'RTGS Done', '13.08.2026', '167295972 / 181184835'],
  ['Blue Dart', '2026733R00005390', '31.07.2026', 12352.46, 'RTGS Done', '18.08.2026', '250855296'],
  ['Om Electronics', 'OMEB/2427/26-27', '24.07.2026', 30700.00, '', '', ''],
  ['Kumaravelan Enzolt', 'EMP-AUG-2026-1', '13.08.2026', 3800.00, 'RTGS Done', '13.08.2026', '180332520'],
  ['Ashokan Rajendiran Enzolt', 'EMP-AUG-2026-2', '13.08.2026', 2500.00, 'RTGS Done', '13.08.2026', '181032635'],
  ['Sunrises Power Industries', 'SPI-AUG-2026', '18.08.2026', 300000.00, 'RTGS Done', '18.08.2026', '251011306'],
  ['Sri Meenakshi Enterprises', 'SME-AUG-2026', '19.08.2026', 8850.00, 'RTGS Done', '19.08.2026', '354266940'],
  ['Access Online Services Pvt Ltd', 'AOS-AUG-2026', '25.08.2026', 41300.00, 'RTGS Done', '25.08.2026', '385271611'],
  ['Fedexx Express', 'MAA/DDU/18807', '25.08.2026', 49236.00, 'RTGS Done', '29.08.2026', 'DHMPB8F1UDR0UH'],
  ['Asha Advertising', 'Marketing Exp', '29.08.2026', 8500.00, 'RTGS Done', '29.08.2026', '148816636'],
  ['HD Sheet Metal Works', 'HD/DC/26-27/258', '27.07.2026', 461852.00, '', '', ''],
  ['Mr. Nandha Kumar Sales Manager', 'Booking Charges', '29.08.2026', 1550.00, 'RTGS Done', '10.09.2026', 'Paid'],
  ['Sunrises Power Industry', 'SPI/PI/0067', '07.07.2026', 188800.00, 'RTGS Done', '03.09.2026', '372120240'],
  ['CARDFING GLOBAL TECH', 'CGT-QUOT-26/27-5305', '20.07.2026', 50740.00, 'RTGS Done', '25.09.2026', '167971377 / 429380489'],
  ['OM Electronics', 'OMEB/2888/26-27', '14.08.2026', 5700.00, 'RTGS DONE', '25.09.2026', '430701906'],
  ['OM Electronics', 'OMEB/3019/26-27', '20.09.2026', 31000.00, 'RTGS DONE', '25.09.2026', '430701906'],
  ['OM Electronics', 'OMEB/3814/26-27', '23.09.2026', 29300.00, 'RTGS DONE', '25.09.2026', '430701906'],
  ['K.M Enterprises', 'Proforma /KME/26-27/0404', '05.09.2026', 19262.00, 'RTGS DONE', '25.09.2026', '430148405'],
  ['Blue Dart Express Limited', '2026833R00006025', '31.08.2026', 24664.02, 'RTGS DONE', '25.09.2026', '431225665'],
  ['Eminence Electroappliances Pvt Ltd', 'QT-000160', '19.08.2026', 59413.00, 'RTGS DONE', '25.09.2026', '429300448'],
  ['Bright Rubber & Plastics', 'Proforma Invoice', '18.09.2026', 24544.00, 'RTGS DONE', '25.09.2026', '429556833'],
  ['Amazing Engineering', '0564', '16.09.2026', 14127.00, 'RTGS DONE', '16.09.2026', 'SBI426259418171'],
  ['ARB Accessories Pvt Ltd', 'IN102627035646', '03.10.2026', 12036.00, 'Rs. 15,000 RTGS DONE', '01.10.2026', '481532375'],
  ['ELCOM Internation Pvt Ltd', 'ED27003335', '05.09.2026', 45135.00, 'RTGS DONE', '07.10.2026', 'PAID'],
  ['ELCOM Internation Pvt Ltd', 'ED27003389', '08.09.2026', 63141.00, 'RTGS DONE', '07.10.2026', 'PAID'],
  ['Karthik Steel', 'KS/0402/2026-27', '29.09.2026', 107140.00, 'RTGS DONE', '08.10.2026', 'PAID'],
  ['OM Electronics', 'OMEB/4155/26-27', '08.10.2026', 33800.00, 'RTGS DONE', '22.10.2026', 'PAID'],
  ['AK Signs', '2785', '08.10.2026', 29648.00, 'RTGS DONE', '22.10.2026', 'PAID'],
  ['KM ENTERPRISES', 'KME/26-27/0460', '23.10.2026', 2269.00, 'RTGS DONE', '22.10.2026', 'PAID'],
  ['Sunroot Power Systems', '344', '09.10.2026', 37949.00, 'RTGS DONE', '22.10.2026', 'PAID'],
  ['S B ASSOCIATES', '49743', '14.10.2026', 620.00, 'RTGS DONE', '22.10.2026', 'PAID'],
  ['S B ASSOCIATES', '49740', '14.10.2026', 13877.00, 'RTGS DONE', '22.10.2026', 'PAID'],
  ['KTRON AI ROBOTICS PVT LTD', 'Proforma Invoice', '12.10.2026', 25534.00, 'RTGS DONE', '', 'PAID'],
  ['Arb Accessories Private Limited', 'Quotation', '28.09.2026', 12213.00, 'RTGS DONE', '', 'PAID'],
  ['SAI TECHNOPLAS', '2026-27-GST/025', '24.10.2026', 17835.00, 'RTGS DONE', '12.11.2026', 'PAID'],
  ['ALAMDAR TRADERS', 'ATBZR/3627/26-27', '29.10.2026', 12213.00, 'RTGS DONE', '12.11.2026', 'PAID'],
  ['COMPUTER PLANET', 'GST/CP26-27/3037', '06.11.2026', 750.00, 'RTGS DONE', '18.11.2026', 'PAID'],
  ['ALAMDAR TRADERS', 'ATBZR/3317/26-27', '10.10.2026', 4814.00, 'RTGS DONE', '18.11.2026', 'PAID'],
  ['ALAMDAR TRADERS', 'ATBZR/3840/26-27', '12.11.2026', 31426.00, 'RTGS DONE', '18.11.2026', 'PAID'],
  ['Blue Dart', '2026933R00007312', '30.09.2026', 21022.01, 'RTGS DONE', '18.11.2026', 'PAID'],
  ['NITHY LASER ART', '133/2026-27', '16.11.2026', 31860.00, 'RTGS DONE', '18.11.2026', 'PAID'],
  ['AMAZING ENGINEERING', '742', '11.11.2026', 12785.00, 'NEFT', '24.11.2026', 'CNAFNHSDN4'],
  ['AMAZING ENGINEERING', '766', '18.11.2026', 14455.00, 'NEFT', '24.11.2026', 'CNAFNHSDN4'],
  ['PRATHIKSHA CAMERA', 'GST-202627-1308', '27.11.2026', 460000.00, 'PAID', '27.11.2026', ''],
  ['PRATHIKSHA CAMERA', 'GST-2026-27-1311', '28.11.2026', 23000.00, 'PAID', '28.11.2026', ''],
  ['OM ELECTRONICS', 'OMEB/4891/26-27', '12.11.2026', 31000.00, 'RTGS DONE', '07.12.2026', ''],
  ['ELCOM INTERNATIONAL', 'ED27003796', '28.09.2026', 162414.00, 'RTGS DONE', '07.12.2026', ''],
  ['AMAZING ENGINEERING', '0593', '26.09.2026', 5420.00, 'RTGS DONE', '01.10.2026', '480260725'],
  ['AMAZING ENGINEERING', '802', '01.12.2026', 22715.00, 'RTGS DONE', '07.12.2026', ''],
  ['Trending Testing Services and Labs', 'Proforma Invoice', '22.05.2026', 70800.00, 'RTGS Done', '07.12.2026', '252554207'],
  ['Trending Testing Services and Labs', '2026166', '09.10.2026', 14160.00, 'RTGS DONE', '07.12.2026', ''],
  ['Katworks', 'Advance paid - Sep', '16.09.2026', 233640.00, 'RTGS DONE', '16.09.2026', ''],
  ['Katworks', 'Advance paid - Oct', '09.10.2026', 150000.00, 'RTGS DONE', '09.10.2026', ''],
  ['KATWORKS ENGINEERING', 'D35/26-27', '14.10.2026', 500025.00, 'RTGS DONE', '07.12.2026', ''],
  ['Katworks', 'Advance paid - Jun', '04.06.2026', 50000.00, 'cash paid', '04.06.2026', 'cash paid'],
  ['Katworks', 'Advance paid - Jul 10', '10.07.2026', 70000.00, 'RTGS Done', '10.07.2026', '188763254'],
  ['Katworks', 'Advance paid - Jul 14', '14.07.2026', 207980.00, 'cash paid', '14.07.2026', 'cash paid'],
  ['Katworks', 'Advance paid - Dec', '07.12.2026', 73220.00, 'RTGS Done', '07.12.2026', ''],
  ['Katworks', 'D43/26-27', '08.12.2026', 401200.00, '', '', ''],
  ['OM ELECTRONICS', 'OMEB/5464/26-27', '17.12.2026', 31000.00, 'RTGS Done', '23.12.2026', ''],
  ['AK SINGS', '4084', '17.12.2026', 1180.00, 'RTGS Done', '23.12.2026', ''],
  ['KARTHIK STEEL', 'KS/0790/2026-27', '21.12.2026', 53958.00, 'RTGS Done', '23.12.2026', ''],
  ['Blue Dart', '2026A33R00003057', '31.10.2026', 51437.24, 'RTGS Done', '23.12.2026', ''],
  ['MV Engineering', 'INV-MV/25-26/263', '06.08.2025', 253904.00, 'RTGS Done', '26.12.2026', '378095898'],
  ['Blue Dart', '2026B33R00005587', '30.11.2026', 33972.20, 'RTGS Done', '26.12.2026', 'PAID'],
  ['GR PACKERS', '26-27/79 PROFORMA WITH 3 BILL', '31.08.2026', 280132.00, 'RTGS DONE', '26.12.2026', '372476425'],
];

function parseExcelDateToYmd(raw: string): string | null {
  const s = (raw || '').trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const slashMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const [, m, d, y] = slashMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  const dotMatch = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (dotMatch) {
    const [, d, m, y] = dotMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return null;
}

function inferPaymentMode(paymentText: string): 'upi' | 'bank_transfer' | 'cash' | 'cheque' | 'card' {
  const t = paymentText.toLowerCase();
  if (t.includes('cash')) return 'cash';
  if (t.includes('cheque')) return 'cheque';
  if (t.includes('card')) return 'card';
  return 'bank_transfer';
}

export async function seedLivePayments(pool: mysql.Pool): Promise<void> {
  const [countRows]: any = await pool.query(
    "SELECT COUNT(*) as count FROM payment_entries WHERE voucher_number LIKE 'ENZ-XLS-%'"
  );
  if ((countRows[0]?.count || 0) > 0) {
    return;
  }

  let inserted = 0;
  for (let i = 0; i < EXCEL_PAYMENTS.length; i++) {
    const [vendorName, invoiceNumber, rawDate, amount, paymentText, rawRtgsDate, refNo] = EXCEL_PAYMENTS[i];
    const invoiceYmd = parseExcelDateToYmd(rawDate) || '2026-01-01';
    const rtgsYmd = parseExcelDateToYmd(rawRtgsDate);
    const isPaid = Boolean(paymentText.trim() || rtgsYmd);
    const paymentStatus = isPaid ? 'paid' : 'unpaid';
    const amountPaid = isPaid ? amount : 0;
    const dueAmount = isPaid ? 0 : amount;
    const paymentMode = inferPaymentMode(paymentText);
    const voucherNumber = `ENZ-XLS-${String(i + 1).padStart(4, '0')}`;
    const billId = `BILL-ENZ-${String(i + 1).padStart(4, '0')}`;

    const [matchingVendors]: any = await pool.query(
      'SELECT id FROM vendors WHERE LOWER(TRIM(vendor_name)) = ? ORDER BY id ASC LIMIT 1',
      [vendorName.trim().toLowerCase()]
    );
    const vendorId = matchingVendors[0]?.id ?? null;

    await pool.query(
      `INSERT INTO payment_entries (
        voucher_number, company_name, invoice_number, bill_id, invoice_date, vendor_name, vendor_id,
        total_amount, amount_paid, due_amount, gst_rate, client_type, party_name, payment_type,
        payment_mode, payment_status, gst_type, amount, payment_date, rtgs_done_date, payment_reference, status, created_by
      ) VALUES (?, 'Enzolt Energy', ?, ?, ?, ?, ?, ?, ?, ?, 0, 'vendor', ?, 'vendor_payment', ?, ?, 'intra_state', ?, ?, ?, ?, 'pending', 1)`,
      [
        voucherNumber,
        invoiceNumber.trim(),
        billId,
        invoiceYmd,
        vendorName.trim(),
        vendorId,
        amount,
        amountPaid,
        dueAmount,
        vendorName.trim(),
        paymentMode,
        paymentStatus,
        amountPaid,
        rtgsYmd,
        rtgsYmd,
        refNo.trim() || null,
      ]
    );
    inserted++;
  }

  if (inserted > 0) {
    console.log(`[Enzolt Energy Database] Seeded ${inserted} payment entries from Excel sheet`);
  }
}
