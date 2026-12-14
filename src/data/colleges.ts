export interface College {
  id: string;
  fr: string;
  ar: string;
  wilaya: string;
}

/**
 * Algerian higher-education institutions used by registration/profile.
 * Includes universities, university centres, ENS, and national grandes ecoles.
 * Ordered by wilaya then name.
 */
export const COLLEGES: College[] = [
  // Adrar
  { id: 'univ-adrar', fr: "Université Ahmed Draïa - Adrar", ar: "جامعة أحمد دراية - أدرار", wilaya: 'Adrar' },
  // Chlef
  { id: 'univ-chlef', fr: "Université Hassiba Benbouali - Chlef", ar: "جامعة حسيبة بن بوعلي - الشلف", wilaya: 'Chlef' },
  // Laghouat
  { id: 'univ-laghouat', fr: "Université Amar Telidji - Laghouat", ar: "جامعة عمار ثليجي - الأغواط", wilaya: 'Laghouat' },
  { id: 'ens-laghouat', fr: "École Normale Supérieure - Laghouat", ar: "المدرسة العليا للأساتذة - الأغواط", wilaya: 'Laghouat' },
  { id: 'univ-aflou', fr: "Centre Universitaire d'Aflou", ar: "المركز الجامعي بأفلو", wilaya: 'Laghouat' },
  // Oum El Bouaghi
  { id: 'univ-oum-el-bouaghi', fr: "Université Larbi Ben M'hidi - Oum El Bouaghi", ar: "جامعة العربي بن مهيدي - أم البواقي", wilaya: 'Oum El Bouaghi' },
  // Batna
  { id: 'univ-batna1', fr: "Université Hadj Lakhdar - Batna 1", ar: "جامعة الحاج لخضر - باتنة 1", wilaya: 'Batna' },
  { id: 'univ-batna2', fr: "Université Mostefa Ben Boulaïd - Batna 2", ar: "جامعة مصطفى بن بولعيد - باتنة 2", wilaya: 'Batna' },
  { id: 'univ-batna-tech', fr: "Institut des Sciences et Techniques Appliquées - Batna", ar: "معهد العلوم والتقنيات التطبيقية - باتنة", wilaya: 'Batna' },
  { id: 'univ-illizi2', fr: "Centre Universitaire de Barika", ar: "المركز الجامعي بريكة", wilaya: 'Batna' },
  // Bejaia
  { id: 'univ-bejaia', fr: "Université Abderrahmane Mira - Béjaïa", ar: "جامعة عبد الرحمان ميرة - بجاية", wilaya: 'Béjaïa' },
  { id: 'ens-bejaia', fr: "École Normale Supérieure - Béjaïa", ar: "المدرسة العليا للأساتذة - بجاية", wilaya: 'Béjaïa' },
  // Biskra
  { id: 'univ-biskra', fr: "Université Mohamed Khider - Biskra", ar: "جامعة محمد خيضر - بسكرة", wilaya: 'Biskra' },
  // Bechar
  { id: 'univ-bechar', fr: "Université Tahri Mohamed - Béchar", ar: "جامعة طاهري محمد - بشار", wilaya: 'Béchar' },
  // Blida
  { id: 'univ-blida1', fr: "Université Saad Dahlab - Blida 1", ar: "جامعة سعد دحلب - البليدة 1", wilaya: 'Blida' },
  { id: 'univ-blida2', fr: "Université Lounici Ali - Blida 2", ar: "جامعة لونيسي علي - البليدة 2", wilaya: 'Blida' },
  { id: 'ens-blida', fr: "École Normale Supérieure - Blida", ar: "المدرسة العليا للأساتذة - البليدة", wilaya: 'Blida' },
  // Bouira
  { id: 'univ-bouira', fr: "Université Akli Mohand Oulhadj - Bouira", ar: "جامعة أكلي محند أولحاج - البويرة", wilaya: 'Bouira' },
  { id: 'ens-bouira', fr: "École Normale Supérieure - Bouira", ar: "المدرسة العليا للأساتذة - البويرة", wilaya: 'Bouira' },
  // Tamanrasset
  { id: 'univ-tamanrasset', fr: "Université de Tamanrasset", ar: "جامعة تمنراست", wilaya: 'Tamanrasset' },
  // Tebessa
  { id: 'univ-tebessa', fr: "Université Larbi Tebessi - Tébessa", ar: "جامعة العربي التبسي - تبسة", wilaya: 'Tébessa' },
  // Tlemcen
  { id: 'univ-tlemcen', fr: "Université Abou Bekr Belkaid - Tlemcen", ar: "جامعة أبي بكر بلقايد - تلمسان", wilaya: 'Tlemcen' },
  { id: 'ens-tlemcen', fr: "École Normale Supérieure - Tlemcen", ar: "المدرسة العليا للأساتذة - تلمسان", wilaya: 'Tlemcen' },
  { id: 'univ-maghnia', fr: "Centre Universitaire de Maghnia", ar: "المركز الجامعي مغنية", wilaya: 'Tlemcen' },
  // Tiaret
  { id: 'univ-tiaret', fr: "Université Ibn Khaldoun - Tiaret", ar: "جامعة ابن خلدون - تيارت", wilaya: 'Tiaret' },
  // Tizi Ouzou
  { id: 'univ-tizi-ouzou', fr: "Université Mouloud Mammeri - Tizi Ouzou", ar: "جامعة مولود معمري - تيزي وزو", wilaya: 'Tizi Ouzou' },
  // Alger
  { id: 'univ-alger1', fr: "Université d'Alger 1 Benyoucef Benkhedda", ar: "جامعة الجزائر 1 بن يوسف بن خدة", wilaya: 'Alger' },
  { id: 'univ-alger2', fr: "Université d'Alger 2 Abou El Kacem Saâdallah", ar: "جامعة الجزائر 2 أبو القاسم سعد الله", wilaya: 'Alger' },
  { id: 'univ-alger3', fr: "Université d'Alger 3 Brahim Soltane Chaibout", ar: "جامعة الجزائر 3 إبراهيم سلطان شيبوط", wilaya: 'Alger' },
  { id: 'usthb', fr: "USTHB - Université des Sciences et de la Technologie Houari Boumediene", ar: "جامعة هواري بومدين للعلوم والتكنولوجيا", wilaya: 'Alger' },
  { id: 'enp', fr: "École Nationale Polytechnique (ENP)", ar: "المدرسة الوطنية المتعددة التقنيات", wilaya: 'Alger' },
  { id: 'esi', fr: "École Nationale Supérieure d'Informatique (ESI)", ar: "المدرسة الوطنية العليا للإعلام الآلي", wilaya: 'Alger' },
  { id: 'esi-sba', fr: "École Nationale Supérieure d'Informatique (ESI) - Sidi Bel Abbès", ar: "المدرسة الوطنية العليا للإعلام الآلي - سيدي بلعباس", wilaya: 'Sidi Bel Abbès' },
  { id: 'ensia', fr: "École Nationale Supérieure en Intelligence Artificielle (ENSIA)", ar: "المدرسة الوطنية العليا للذكاء الاصطناعي", wilaya: 'Alger' },
  { id: 'ens-kouba', fr: "École Normale Supérieure - Kouba (Vieux-Kouba)", ar: "المدرسة العليا للأساتذة - القبة القديمة", wilaya: 'Alger' },
  { id: 'ens-bouzareah', fr: "École Normale Supérieure - Bouzaréah", ar: "المدرسة العليا للأساتذة - بوزريعة", wilaya: 'Alger' },
  { id: 'ens-jsf', fr: "ENSJSI - École Nationale Supérieure de Journalisme et des Sciences de l'Information", ar: "المدرسة الوطنية العليا للصحافة وعلوم الإعلام", wilaya: 'Alger' },
  { id: 'ensa', fr: "École Polytechnique d'Architecture et d'Urbanisme (EPAU)", ar: "المدرسة المتعددة التقنيات للهندسة المعمارية والعمران", wilaya: 'Alger' },
  { id: 'ensv', fr: "École Nationale Supérieure Vétérinaire (ENSV)", ar: "المدرسة الوطنية العليا للبيطرة", wilaya: 'Alger' },
  { id: 'enssmal', fr: "École Nationale Supérieure des Sciences de la Mer et de l'Aménagement du Littoral (ENSSMAL)", ar: "المدرسة الوطنية العليا لعلوم البحر وتهيئة الساحل", wilaya: 'Alger' },
  { id: 'enstp', fr: "École Nationale Supérieure des Travaux Publics (ENSTP)", ar: "المدرسة الوطنية العليا للأشغال العمومية", wilaya: 'Alger' },
  { id: 'ensta', fr: "École Nationale Supérieure des Technologies Avancées (ENSTA)", ar: "المدرسة الوطنية العليا للتكنولوجيات المتقدمة", wilaya: 'Alger' },
  { id: 'hec', fr: "HEC Alger - École des Hautes Études Commerciales", ar: "المدرسة العليا للتجارة - الجزائر", wilaya: 'Alger' },
  { id: 'essca', fr: "ESC Alger - École Supérieure de Commerce", ar: "المدرسة العليا للتجارة بالجزائر", wilaya: 'Alger' },
  { id: 'enssea', fr: "ENSSEA - École Nationale Supérieure de Statistique et d'Économie Appliquée", ar: "المدرسة الوطنية العليا للإحصاء والاقتصاد التطبيقي", wilaya: 'Alger' },
  { id: 'ensm', fr: "École Nationale Supérieure de Management (ENSM)", ar: "المدرسة الوطنية العليا للتسيير", wilaya: 'Alger' },
  { id: 'ensam', fr: "École Nationale Supérieure des Arts et Métiers (ENSAM)", ar: "المدرسة الوطنية العليا للفنون والمهن", wilaya: 'Alger' },
  { id: 'esti', fr: "École Supérieure des Technologies Industrielles (ESTI) - Annaba", ar: "المدرسة العليا للتكنولوجيات الصناعية - عنابة", wilaya: 'Annaba' },
  { id: 'essa', fr: "École Supérieure des Sciences Appliquées (ESSA) - Alger", ar: "المدرسة العليا في العلوم التطبيقية - الجزائر", wilaya: 'Alger' },
  { id: 'essa-tlemcen', fr: "École Supérieure des Sciences Appliquées (ESSA) - Tlemcen", ar: "المدرسة العليا في العلوم التطبيقية - تلمسان", wilaya: 'Tlemcen' },
  { id: 'essa-tiaret', fr: "École Supérieure des Sciences Appliquées (ESSA) - Tiaret", ar: "المدرسة العليا في العلوم التطبيقية - تيارت", wilaya: 'Tiaret' },
  { id: 'ina', fr: "École Nationale Supérieure Agronomique (ENSA / ex-INA)", ar: "المدرسة الوطنية العليا للفلاحة", wilaya: 'Alger' },
  { id: 'ensp', fr: "École Nationale Supérieure de Sciences Politiques (ENSSP)", ar: "المدرسة الوطنية العليا للعلوم السياسية", wilaya: 'Alger' },
  { id: 'esgen', fr: "École Supérieure de Gestion et d'Économie Numérique (ESGEN)", ar: "المدرسة العليا للتسيير والاقتصاد الرقمي", wilaya: 'Koléa' },
  // Djelfa
  { id: 'univ-djelfa', fr: "Université Ziane Achour - Djelfa", ar: "جامعة زيان عاشور - الجلفة", wilaya: 'Djelfa' },
  { id: 'ens-djelfa', fr: "École Normale Supérieure - Djelfa", ar: "المدرسة العليا للأساتذة - الجلفة", wilaya: 'Djelfa' },
  // Jijel
  { id: 'univ-jijel', fr: "Université Mohammed Seddik Benyahia - Jijel", ar: "جامعة محمد الصديق بن يحيى - جيجل", wilaya: 'Jijel' },
  { id: 'ens-jijel', fr: "École Normale Supérieure - Jijel", ar: "المدرسة العليا للأساتذة - جيجل", wilaya: 'Jijel' },
  // Setif
  { id: 'univ-setif1', fr: "Université Ferhat Abbas - Sétif 1", ar: "جامعة فرحات عباس - سطيف 1", wilaya: 'Sétif' },
  { id: 'univ-setif2', fr: "Université Mohamed Lamine Debaghine - Sétif 2", ar: "جامعة محمد لمين دباغين - سطيف 2", wilaya: 'Sétif' },
  { id: 'ens-setif', fr: "École Normale Supérieure - Sétif (Messaoud Zeghar)", ar: "المدرسة العليا للأساتذة - سطيف", wilaya: 'Sétif' },
  // Saida
  { id: 'univ-saida', fr: "Université Dr Moulay Tahar - Saïda", ar: "جامعة الدكتور مولاي الطاهر - سعيدة", wilaya: 'Saïda' },
  // Skikda
  { id: 'univ-skikda', fr: "Université 20 Août 1955 - Skikda", ar: "جامعة 20 أوت 1955 - سكيكدة", wilaya: 'Skikda' },
  { id: 'ens-skikda', fr: "École Normale Supérieure - Skikda", ar: "المدرسة العليا للأساتذة - سكيكدة", wilaya: 'Skikda' },
  // Sidi Bel Abbes
  { id: 'univ-sba', fr: "Université Djillali Liabes - Sidi Bel Abbès", ar: "جامعة جيلالي ليابس - سيدي بلعباس", wilaya: 'Sidi Bel Abbès' },
  { id: 'essb-sba', fr: "École Supérieure en Sciences Biologiques d'Oran (ESSBO) / SBA", ar: "مدرسة عليا في العلوم البيولوجية - سيدي بلعباس", wilaya: 'Sidi Bel Abbès' },
  // Annaba
  { id: 'univ-annaba', fr: "Université Badji Mokhtar - Annaba", ar: "جامعة باجي مختار - عنابة", wilaya: 'Annaba' },
  { id: 'ens-annaba', fr: "École Normale Supérieure - Annaba (Technologie)", ar: "المدرسة العليا للأساتذة - عنابة", wilaya: 'Annaba' },
  // Guelma
  { id: 'univ-guelma', fr: "Université 8 Mai 1945 - Guelma", ar: "جامعة 8 ماي 1945 - قالمة", wilaya: 'Guelma' },
  // Constantine
  { id: 'univ-constantine1', fr: "Université Frères Mentouri - Constantine 1", ar: "جامعة الإخوة منتوري - قسنطينة 1", wilaya: 'Constantine' },
  { id: 'univ-constantine2', fr: "Université Abdelhamid Mehri - Constantine 2", ar: "جامعة عبد الحميد مهري - قسنطينة 2", wilaya: 'Constantine' },
  { id: 'univ-constantine3', fr: "Université Salah Boubnider - Constantine 3", ar: "جامعة صالح بوبنيدر - قسنطينة 3", wilaya: 'Constantine' },
  { id: 'ens-constantine', fr: "École Normale Supérieure - Constantine (Assia Djebar)", ar: "المدرسة العليا للأساتذة - قسنطينة", wilaya: 'Constantine' },
  { id: 'esptic', fr: "École Supérieure des Technologies de l'Information et de la Communication (ESTIC)", ar: "المدرسة العليا لتكنولوجيات الإعلام والاتصال", wilaya: 'Constantine' },
  // Medea
  { id: 'univ-medea', fr: "Université Yahia Fares - Médéa", ar: "جامعة يحيى فارس - المدية", wilaya: 'Médéa' },
  { id: 'ens-medea', fr: "École Normale Supérieure - Médéa", ar: "المدرسة العليا للأساتذة - المدية", wilaya: 'Médéa' },
  // Mostaganem
  { id: 'univ-mostaganem', fr: "Université Abdelhamid Ibn Badis - Mostaganem", ar: "جامعة عبد الحميد بن باديس - مستغانم", wilaya: 'Mostaganem' },
  { id: 'ens-mostaganem', fr: "École Normale Supérieure - Mostaganem", ar: "المدرسة العليا للأساتذة - مستغانم", wilaya: 'Mostaganem' },
  // M'Sila
  { id: 'univ-msila', fr: "Université Mohamed Boudiaf - M'Sila", ar: "جامعة محمد بوضياف - المسيلة", wilaya: "M'Sila" },
  { id: 'univ-bousaada', fr: "Centre Universitaire de Bou Saâda", ar: "المركز الجامعي بوسعادة", wilaya: "M'Sila" },
  { id: 'ens-bousaada', fr: "École Normale Supérieure - Bou Saâda", ar: "المدرسة العليا للأساتذة - بوسعادة", wilaya: "M'Sila" },
  // Mascara
  { id: 'univ-mascara', fr: "Université Mustapha Stambouli - Mascara", ar: "جامعة مصطفى اسطمبولي - معسكر", wilaya: 'Mascara' },
  // Ouargla
  { id: 'univ-ouargla', fr: "Université Kasdi Merbah - Ouargla", ar: "جامعة قاصدي مرباح - ورقلة", wilaya: 'Ouargla' },
  { id: 'ens-ouargla', fr: "École Normale Supérieure - Ouargla", ar: "المدرسة العليا للأساتذة - ورقلة", wilaya: 'Ouargla' },
  // Oran
  { id: 'univ-oran1', fr: "Université Oran 1 Ahmed Ben Bella", ar: "جامعة وهران 1 أحمد بن بلة", wilaya: 'Oran' },
  { id: 'univ-oran2', fr: "Université Oran 2 Mohamed Ben Ahmed", ar: "جامعة وهران 2 محمد بن أحمد", wilaya: 'Oran' },
  { id: 'usto', fr: "USTO-MB - Université des Sciences et de la Technologie d'Oran", ar: "جامعة العلوم والتكنولوجيا محمد بوضياف - وهران", wilaya: 'Oran' },
  { id: 'ens-oran', fr: "École Normale Supérieure - Oran (Ammour Ahmed)", ar: "المدرسة العليا للأساتذة - وهران", wilaya: 'Oran' },
  { id: 'esse-oran', fr: "École Supérieure en Sciences Biologiques d'Oran (ESSBO)", ar: "المدرسة العليا في العلوم البيولوجية - وهران", wilaya: 'Oran' },
  { id: 'esgee-oran', fr: "École Supérieure en Génie Électrique et Énergétique d'Oran (ESGEE)", ar: "المدرسة العليا في الهندسة الكهربائية والطاقوية - وهران", wilaya: 'Oran' },
  // El Bayadh
  { id: 'univ-bayadh', fr: "Centre Universitaire Nour Bachir - El Bayadh", ar: "المركز الجامعي نور البشير - البيض", wilaya: 'El Bayadh' },
  // Bordj Bou Arreridj
  { id: 'univ-bba', fr: "Université Mohamed El Bachir El Ibrahimi - Bordj Bou Arreridj", ar: "جامعة محمد البشير الإبراهيمي - برج بوعريريج", wilaya: 'Bordj Bou Arreridj' },
  // Boumerdes
  { id: 'univ-boumerdes', fr: "Université M'Hamed Bougara - Boumerdès", ar: "جامعة امحمد بوقرة - بومرداس", wilaya: 'Boumerdès' },
  { id: 'univ-boumerdes2', fr: "Institut National d'Électricité et d'Électronique (INELEC) - Boumerdès", ar: "المعهد الوطني للكهرباء والإلكترونيك - بومرداس", wilaya: 'Boumerdès' },
  // El Tarf
  { id: 'univ-eltarf', fr: "Université Chadli Bendjedid - El Tarf", ar: "جامعة الشاذلي بن جديد - الطارف", wilaya: 'El Tarf' },
  // Tindouf
  { id: 'univ-tindouf', fr: "Centre Universitaire Ali Kafi - Tindouf", ar: "المركز الجامعي علي كافي - تندوف", wilaya: 'Tindouf' },
  // Tissemsilt
  { id: 'univ-tissemsilt', fr: "Centre Universitaire Ahmed Ben Yahia El Wancharissi - Tissemsilt", ar: "المركز الجامعي أحمد بن يحيى الونشريسي - تيسمسيلت", wilaya: 'Tissemsilt' },
  // El Oued
  { id: 'univ-eloued', fr: "Université Hamma Lakhdar - El Oued", ar: "جامعة حمه لخضر - الوادي", wilaya: 'El Oued' },
  // Khenchela
  { id: 'univ-khenchela', fr: "Université Abbas Laghrour - Khenchela", ar: "جامعة عباس لغرور - خنشلة", wilaya: 'Khenchela' },
  { id: 'ens-khenchela', fr: "École Normale Supérieure - Khenchela", ar: "المدرسة العليا للأساتذة - خنشلة", wilaya: 'Khenchela' },
  // Souk Ahras
  { id: 'univ-soukahras', fr: "Université Mohamed Chérif Messaadia - Souk Ahras", ar: "جامعة محمد الشريف مساعدية - سوق أهراس", wilaya: 'Souk Ahras' },
  // Tipaza
  { id: 'univ-tipaza', fr: "Centre Universitaire Morsli Abdellah - Tipaza", ar: "المركز الجامعي مرسلي عبد الله - تيبازة", wilaya: 'Tipaza' },
  // Mila
  { id: 'univ-mila', fr: "Université Abdelhafid Boussouf - Mila", ar: "جامعة عبد الحفيظ بوالصوف - ميلة", wilaya: 'Mila' },
  { id: 'univ-mila-centre', fr: "Centre Universitaire de Mila", ar: "المركز الجامعي ميلة", wilaya: 'Mila' },
  // Ain Defla
  { id: 'univ-khemis', fr: "Université Djilali Bounaama - Khemis Miliana", ar: "جامعة الجيلالي بونعامة - خميس مليانة", wilaya: 'Aïn Defla' },
  // Naama
  { id: 'univ-naama', fr: "Centre Universitaire Salhi Ahmed - Naâma", ar: "المركز الجامعي صالحي أحمد - النعامة", wilaya: 'Naâma' },
  // Ain Temouchent
  { id: 'univ-ain-temouchent', fr: "Université Belhadj Bouchaib - Aïn Témouchent", ar: "جامعة بلحاج بوشعيب - عين تموشنت", wilaya: 'Aïn Témouchent' },
  // Ghardaia
  { id: 'univ-ghardaia', fr: "Université de Ghardaïa", ar: "جامعة غرداية", wilaya: 'Ghardaïa' },
  { id: 'ens-ghardaia', fr: "École Normale Supérieure - Ghardaïa", ar: "المدرسة العليا للأساتذة - غرداية", wilaya: 'Ghardaïa' },
  // Tiaret
  { id: 'ens-tiaret', fr: "École Normale Supérieure - Tiaret", ar: "المدرسة العليا للأساتذة - تيارت", wilaya: 'Tiaret' },
  // El Oued
  { id: 'ens-eloued', fr: "École Normale Supérieure - El Oued", ar: "المدرسة العليا للأساتذة - الوادي", wilaya: 'El Oued' },
  // Tébessa
  { id: 'ens-tebessa', fr: "École Normale Supérieure - Tébessa", ar: "المدرسة العليا للأساتذة - تبسة", wilaya: 'Tébessa' },
  // Sidi Bel Abbès
  { id: 'ens-sba', fr: "École Normale Supérieure - Sidi Bel Abbès", ar: "المدرسة العليا للأساتذة - سيدي بلعباس", wilaya: 'Sidi Bel Abbès' },
  // Béchar
  { id: 'ens-bechar', fr: "École Normale Supérieure - Béchar", ar: "المدرسة العليا للأساتذة - بشار", wilaya: 'Béchar' },
  // Relizane
  { id: 'univ-relizane', fr: "Université Ahmed Zabana - Relizane", ar: "جامعة أحمد زبانة - غليزان", wilaya: 'Relizane' },
  { id: 'ens-relizane', fr: "École Normale Supérieure - Relizane", ar: "المدرسة العليا للأساتذة - غليزان", wilaya: 'Relizane' },
  // Timimoun
  { id: 'univ-timimoun', fr: "Université de Timimoun", ar: "جامعة تيميمون", wilaya: 'Timimoun' },
  // Bordj Badji Mokhtar
  { id: 'univ-bordj-baji-mokhtar', fr: "Université de Bordj Badji Mokhtar", ar: "جامعة برج باجي مختار", wilaya: 'Bordj Badji Mokhtar' },
  // Ouled Djellal
  { id: 'univ-ouled-djellal', fr: "Université d'Ouled Djellal", ar: "جامعة أولاد جلال", wilaya: 'Ouled Djellal' },
  // Béni Abbès
  { id: 'univ-beni-abbes', fr: "Université de Béni Abbès", ar: "جامعة بني عباس", wilaya: 'Béni Abbès' },
  // In Salah
  { id: 'univ-in-salah', fr: "Université d'In Salah", ar: "جامعة عين صالح", wilaya: 'In Salah' },
  // In Guezzam
  { id: 'univ-in-guezzam', fr: "Université d'In Guezzam", ar: "جامعة عين قزام", wilaya: 'In Guezzam' },
  // Touggourt
  { id: 'univ-touggourt', fr: "Université de Touggourt", ar: "جامعة تقرت", wilaya: 'Touggourt' },
  // Djanet
  { id: 'univ-djanet', fr: "Université de Djanet", ar: "جامعة جانت", wilaya: 'Djanet' },
  // El M'Ghair
  { id: 'univ-el-mghair', fr: "Université d'El M'Ghair", ar: "جامعة المغير", wilaya: "El M'Ghair" },
  // El Meniaa
  { id: 'univ-el-meniaa', fr: "Université d'El Meniaa", ar: "جامعة المنيعة", wilaya: 'El Meniaa' },
  // Illizi
  { id: 'univ-illizi', fr: "Centre Universitaire d'Illizi", ar: "المركز الجامعي إليزي", wilaya: 'Illizi' },
  // Écoles préparatoires et écoles spécialisées complémentaires
  { id: 'ept-alger', fr: "École Préparatoire en Sciences et Techniques (EPT) - Alger", ar: "التحضيرية في العلوم والتقنيات - الجزائر", wilaya: 'Alger' },
  { id: 'ept-tlemcen', fr: "École Préparatoire en Sciences et Techniques - Tlemcen", ar: "التحضيرية في العلوم والتقنيات - تلمسان", wilaya: 'Tlemcen' },
  { id: 'ensh-blida', fr: "École Nationale Supérieure d'Hydraulique (ENSH) - Blida", ar: "المدرسة الوطنية العليا للهيدروليك - البليدة", wilaya: 'Blida' },
  { id: 'ensm-bouismail', fr: "École Nationale Supérieure Maritime (ENSM) - Bou Ismaïl", ar: "المدرسة الوطنية العليا للبحارة - بوماسيل", wilaya: 'Tipaza' },
  { id: 'ensm-zighoud', fr: "École Nationale Supérieure Maritime (ENSM) - Zighoud Youcef", ar: "المدرسة الوطنية العليا للبحارة - زغود يوسف", wilaya: 'Constantine' },
  { id: 'enba-alger', fr: "École Nationale Supérieure des Beaux-Arts - Alger", ar: "المدرسة الوطنية العليا للفنون الجميلة - الجزائر", wilaya: 'Alger' },
  { id: 'esc-oran', fr: "École Supérieure de Commerce (ESC) - Oran", ar: "المدرسة العليا للتجارة - وهران", wilaya: 'Oran' },
  // Other
  { id: 'other', fr: "Autre établissement / Centre de recherche", ar: "مؤسسة أخرى / مركز بحث", wilaya: '—' }
];

const byId = new Map(COLLEGES.map((college) => [college.id, college]));

export function getCollege(id: string | null | undefined): College | undefined {
  return id ? byId.get(id) : undefined;
}

export function collegeLabel(id: string | null | undefined, locale: string): string {
  const college = getCollege(id);
  if (!college) return id ?? '';
  return locale === 'ar' ? college.ar : college.fr;
}
