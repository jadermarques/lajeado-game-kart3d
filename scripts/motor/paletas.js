// Cores de parede sorteadas para prédio sem fachada própria.
// circuito 2: cada prédio sem fachada própria sorteia uma das fachadas reais da avenida (cores vistas no Street View)
const VPQ=[[7,'#f3f2ee',3,'#5fc3bf'],[7,'#dcd8cf',0,'#1d1d1f'],[7,'#e9e4d8',0,'#b8312f'],[5,'#f4f3f0',0,'#1f3a7a'],[4.5,'#cfcabd',0,'#e9e6df'],[7,'#ece7de',5,'#b8312f'],[8,'#9ca1a5',0,'#f2c230'],
 [7,'#e4e5e3',0,'#f2c230'],[7,'#4a4f55',3,'#1d1d1f'],[7,'#d8d2c4',0,'#f08a2a'],[8,'#73777b',12,'#3a3f46'],[10,'#bcbfc1',0,'#d0202a'],[6,'#efece4',0,'#3a3f46'],[10,'#e2dccf',5,'#8a5a3a'],
 [11,'#f5f5f3',17,'#2a5aa0'],[5,'#f2f0ea',19,'#1f4fa0'],[9,'#3a3e44',3,'#1d1d1f'],[6,'#cbb59c',0,'#f4f4f2'],[7,'#e8e8e6',0,'#c8202a'],[8,'#d3d6d8',0,'#d0306a']];
const VPQT=[[24,'#eeeae0',2,'#8a6a3a'],[27,'#d9dbdc',2,'#b8312f'],[20,'#c3beb0',2,'#d9d4ca'],[27,'#f1eee5',2,'#2f8a6a'],[17,'#f4f2ee',1,'#2a5aa0'],[38,'#e3dccb',2,'#555555'],[30,'#f4f2ee',2,'#f08a2a'],
 [17,'#4a4d52',3,'#2f3438'],[24,'#cfc4b4',2,'#3a3f46'],[33,'#9aa0a6',2,'#2f3438'],[17,'#8fa6b6',3,'#f08a2a'],[20,'#e2e4e4',2,'#b8312f']];
const VBR=[[8,'#e9e9e6',15,'#8a8f96'],[7,'#d8d2c2',15,'#8a6a3a'],[7,'#2f3236',15,'#d42a2a'],[8,'#eef0f2',3,'#1f3f9a'],[7,'#3a3d42',3,'#1e1e1e'],[9,'#c9ccd0',15,'#1f4fb8'],[7,'#e6e2d6',15,'#d42a2a'],
 [8,'#f4f4f2',15,'#1f8a3c'],[6,'#b9a591',15,'#e9e6df'],[10,'#dfe4e8',15,'#5a6a7a'],[7,'#9aa0a6',15,'#f08a2a'],[6,'#ebe6da',0,'#8a6a3a']];
const VBRT=[[13,'#e8dcc0',2,'#8a6a3a'],[16,'#f4f2ee',2,'#2a5aa0']];
const VARY2=[[690,2560,VPQ,VPQT,.34],[0,690,VBR,VBRT,.08],[2560,8200,VBR,VBRT,.08]];
