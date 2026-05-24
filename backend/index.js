const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();
const app = express();
const PORT = 5000;
const SECRET_KEY = "spor_salon_gizli_anahtar";

app.use(cors());
app.use(express.json());

// ==========================================
// 0. AUTH (KAYIT VE GİRİŞ) İŞLEMLERİ
// ==========================================

// Üye Kayıt Ol
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, healthReportExpiry } = req.body;

    const existingUser = await prisma.member.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: "Bu email zaten kayıtlı." });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.member.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phone,
        healthReportExpiry: healthReportExpiry ? new Date(healthReportExpiry) : null,
        role: "MEMBER" 
      }
    });

    res.status(201).json({ message: "Kayıt başarılı, giriş yapabilirsiniz." });
  } catch (error) {
    res.status(500).json({ error: "Kayıt olurken bir hata oluştu." });
  }
});

// Kullanıcı & Admin Girişi
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.member.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: "Kullanıcı bulunamadı." });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(401).json({ error: "Hatalı şifre." });

    const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '1d' });

    delete user.password;

    res.json({ message: "Giriş başarılı", token, user });
  } catch (error) {
    res.status(500).json({ error: "Giriş yapılırken bir hata oluştu." });
  }
});

// Admin Yetki Kontrolü Middleware
const verifyAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(403).json({ error: "Token bulunamadı!" });

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    if (decoded.role !== "ADMIN") return res.status(403).json({ error: "Yetkiniz yok!" });
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Geçersiz token." });
  }
};

// ==========================================
// 1. ÜYE (MEMBER) VE CHECK-IN İŞLEMLERİ
// ==========================================

app.post('/api/members', async (req, res) => {
  try {
    const { firstName, lastName, phone, healthReportExpiry } = req.body;
    const member = await prisma.member.create({
      data: { firstName, lastName, phone, healthReportExpiry: new Date(healthReportExpiry) }
    });
    res.status(201).json(member);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tüm Üyeleri Listele (Admin Detayları İçin Paketler ve Giriş Logları Dahil Edildi)
app.get('/api/members', async (req, res) => {
  const members = await prisma.member.findMany({ 
    include: { 
      subscriptions: { include: { package: true } },
      attendances: true
    } 
  });
  res.json(members);
});

app.post('/api/checkin', async (req, res) => {
  const { memberId } = req.body;
  const member = await prisma.member.findUnique({ where: { id: memberId } });
  
  if (!member) return res.status(404).json({ error: "Üye bulunamadı" });

  const now = new Date();
  if (member.healthReportExpiry && member.healthReportExpiry < now) {
    return res.status(403).json({ error: "Sağlık raporunun süresi dolmuş! Lütfen yenileyin.", requiresUpdate: true });
  }
  
  res.json({ message: "Giriş başarılı, iyi antrenmanlar!" });
});

// ==========================================
// 2. PAKET VE ABONELİK İŞLEMLERİ
// ==========================================

app.post('/api/packages', async (req, res) => {
  const { name, price, allowedDays, timeRange } = req.body;
  const pkg = await prisma.package.create({ data: { name, price, allowedDays, timeRange } });
  res.json(pkg);
});

app.post('/api/subscriptions', async (req, res) => {
  const { memberId, packageId, startDate, endDate, paymentStatus, paymentType } = req.body;
  const sub = await prisma.subscription.create({
    data: { 
        memberId, 
        packageId, 
        startDate: new Date(startDate), 
        endDate: new Date(endDate), 
        paymentStatus,
        paymentType // Yeni kısıt: "monthly" veya "one-time"
    }
  });
  res.json(sub);
});
// ==========================================
// 3. ALET YÖNETİMİ VE BAKIM/TAMİR
// ==========================================

app.post('/api/equipments', async (req, res) => {
  const eq = await prisma.equipment.create({ data: req.body });
  res.json(eq);
});

app.post('/api/maintenance', async (req, res) => {
  const { equipmentId, actionType, cost, description } = req.body;
  const log = await prisma.maintenanceLog.create({ data: { equipmentId, actionType, cost, description } });
  await prisma.equipment.update({ where: { id: equipmentId }, data: { status: actionType } });
  res.json(log);
});

// ==========================================
// 4. BÜTÇE PLANLAMA SORGUSU
// ==========================================

app.get('/api/budget', async (req, res) => {
  const packages = await prisma.package.findMany({ include: { subscriptions: true } });
  const totalIncome = packages.reduce((sum, pkg) => sum + (Number(pkg.price) * pkg.subscriptions.length), 0);

  const maintenanceLogs = await prisma.maintenanceLog.findMany();
  const maintenanceExpense = maintenanceLogs.reduce((sum, log) => sum + Number(log.cost), 0);

  // Personel giderlerini ekle
  const payrolls = await prisma.payroll.findMany();
  const staffExpense = payrolls.reduce((sum, pay) => sum + Number(pay.amount), 0);

  const totalExpense = maintenanceExpense + staffExpense;

  res.json({ totalIncome, maintenanceExpense, staffExpense, totalExpense, netProfit: totalIncome - totalExpense });
});

// ==========================================
// 5. LİSTELEME VE GÜNCELLEME ROTALARI
// ==========================================

app.get('/api/packages', async (req, res) => {
  const packages = await prisma.package.findMany();
  res.json(packages);
});

app.put('/api/members/:id/renew-report', async (req, res) => {
  const { id } = req.params;
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);

  const updatedMember = await prisma.member.update({
    where: { id: parseInt(id) },
    data: { healthReportExpiry: nextYear }
  });
  res.json({ message: "Sağlık raporu 1 yıl uzatıldı", member: updatedMember });
});

app.delete('/api/members/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const memberId = parseInt(id);

    // 1. Önce bağlı olduğu her şeyi temizle (Cascade mantığı)
    await prisma.subscription.deleteMany({ where: { memberId } });
    await prisma.attendance.deleteMany({ where: { memberId } });

    // 2. Artık üyeyi silebilirsin
    await prisma.member.delete({ where: { id: memberId } });

    res.json({ message: 'Üye ve tüm verileri başarıyla silindi.' });
  } catch (error) {
    console.error("Silme Hatası:", error);
    res.status(500).json({ error: "Üye silinemedi: İlişkili kayıtlar olabilir." });
  }
});

app.put('/api/members/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, phone, email } = req.body;

    const updatedMember = await prisma.member.update({
      where: { id: parseInt(id) },
      data: {
        firstName,
        lastName,
        phone,
        email
      }
    });

    res.json(updatedMember);
  } catch (error) {
    console.error("Güncelleme Hatası:", error);
    res.status(500).json({ error: "Üye güncellenemedi." });
  }
});
// Bu rotayı bul ve şu şekilde güncelle (include kısmına dikkat):
app.get('/api/equipments', async (req, res) => {
  const equipments = await prisma.equipment.findMany({
    include: {
      maintenanceLogs: true // Aletleri çekerken logları da beraberinde getir
    }
  });
  res.json(equipments);
});

app.put('/api/equipments/:id/activate', async (req, res) => {
  const { id } = req.params;
  const updatedEquipment = await prisma.equipment.update({
    where: { id: parseInt(id) },
    data: { status: "active" }
  });
  res.json({ message: "Alet tekrar kullanıma açıldı", equipment: updatedEquipment });
});

// Genel Token Doğrulama Middleware (Hem Admin Hem Üye için)
const verifyToken = (req, res, next) => {
const token = req.headers.authorization?.split(" ")[1];
if (!token) return res.status(403).json({ error: "Token bulunamadı!" });
try {
req.user = jwt.verify(token, SECRET_KEY);
next();
} catch (err) {
res.status(401).json({ error: "Geçersiz token." });
}
};

// Giriş yapan kullanıcının kendi tüm detaylarını (Abonelikler dahil) getir
app.get('/api/me', verifyToken, async (req, res) => {
  const user = await prisma.member.findUnique({
    where: { id: req.user.id },
    include: { 
      subscriptions: { 
        include: { package: true },
        orderBy: { endDate: 'desc' } // En son biten paketi en üste al
      } 
    }
  });
  res.json(user);
});

// ==========================================
// 7. CÜZDAN (WALLET) İŞLEMLERİ
// ==========================================

// Cüzdana Para Yükle
app.post('/api/wallet/load', verifyToken, async (req, res) => {
  try {
    const { amount } = req.body;
    const member = await prisma.member.update({
      where: { id: req.user.id },
      data: { walletBalance: { increment: parseFloat(amount) } }
    });
    res.json({ message: "Bakiye başarıyla yüklendi", walletBalance: member.walletBalance });
  } catch (error) {
    res.status(500).json({ error: "Bakiye yüklenirken hata oluştu." });
  }
});

// Cüzdan Bakiyesiyle Paket Satın Al
app.post('/api/wallet/buy', verifyToken, async (req, res) => {
  try {
    const { packageId } = req.body;
    const pkg = await prisma.package.findUnique({ where: { id: packageId } });
    const member = await prisma.member.findUnique({ where: { id: req.user.id } });

    if (member.walletBalance < Number(pkg.price)) {
      return res.status(400).json({ error: "Cüzdan bakiyeniz yetersiz!" });
    }

    // Bakiyeyi düşür
    await prisma.member.update({
      where: { id: req.user.id },
      data: { walletBalance: { decrement: Number(pkg.price) } }
    });

    // 30 Günlük Abonelik Başlat
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    const sub = await prisma.subscription.create({
      data: { memberId: req.user.id, packageId: pkg.id, startDate, endDate, paymentStatus: 'paid_via_wallet' }
    });

    res.json({ message: "Paket başarıyla satın alındı!", sub });
  } catch (error) {
    res.status(500).json({ error: "Satın alma işlemi başarısız oldu." });
  }
});

// QR Okutulduğunda Giriş veya Çıkış Yap (Toggle)
app.post('/api/attendance/toggle', verifyToken, async (req, res) => {
  try {
    const memberId = req.user.id;
    
    // Üyenin içeride olduğu ve henüz çıkış yapmadığı bir kayıt var mı?
    const activeSession = await prisma.attendance.findFirst({
      where: { memberId, checkOut: null }
    });

    if (activeSession) {
      // Çıkış Yap
      await prisma.attendance.update({
        where: { id: activeSession.id },
        data: { checkOut: new Date() }
      });
      return res.json({ message: "Çıkış yapıldı. İyi dinlenmeler!", isInside: false });
    } else {
      // Giriş Yap
      await prisma.attendance.create({ data: { memberId } });
      return res.json({ message: "Giriş yapıldı. İyi antrenmanlar!", isInside: true });
    }
  } catch (error) {
    res.status(500).json({ error: "İşlem başarısız." });
  }
});

// Üyenin İstatistiklerini ve Geçmişini Getir
app.get('/api/attendance/stats', verifyToken, async (req, res) => {
  try {
    const logs = await prisma.attendance.findMany({
      where: { memberId: req.user.id, checkOut: { not: null } },
      orderBy: { checkIn: 'desc' }, // En yeni en üstte
      take: 7 // Son 7 idman
    });

    const activeSession = await prisma.attendance.findFirst({
      where: { memberId: req.user.id, checkOut: null }
    });

    // Grafikler için veriyi harmanla (Dakika cinsinden süre)
    const chartData = logs.reverse().map(log => {
      const durationMs = new Date(log.checkOut) - new Date(log.checkIn);
      const minutes = Math.round(durationMs / 1000 / 60);
      
      const days = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
      const dayName = days[new Date(log.checkIn).getDay()];

      return { gun: dayName, Sure: minutes };
    });

    res.json({ chartData, isInside: !!activeSession });
  } catch (error) {
    res.status(500).json({ error: "Veriler çekilemedi." });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Backend http://localhost:${PORT} adresinde fişek gibi ayakta!`);
});