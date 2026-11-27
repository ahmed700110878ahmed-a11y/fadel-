export interface KotlinFileItem {
  filename: string;
  packagePath: string;
  description: string;
  code: string;
}

export const KOTLIN_FILES: KotlinFileItem[] = [
  {
    filename: 'Theme.kt',
    packagePath: 'ui/theme/Theme.kt',
    description: 'نظام ألوان Material 3 (أزرق كحلي داكن + لمسات ذهبية/برتقالية) للوضع الليلي والنهاري',
    code: `package com.finance.offlineledger.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// ألوان الهوية: الأزرق الكحلي الداكن والذهبي/البرتقالي
val DarkNavyBackground = Color(0xFF081022)
val DarkNavySurface = Color(0xFF0F1B35)
val DarkNavyContainer = Color(0xFF172647)
val GoldPrimary = Color(0xFFF59E0B)
val GoldAccent = Color(0xFFFBBF24)
val AmberDeep = Color(0xFFD97706)

val LightCanvas = Color(0xFFF8FAFC)
val LightSurface = Color(0xFFFFFFFF)
val LightSurfaceVariant = Color(0xFFF1F5F9)
val NavyPrimaryLight = Color(0xFF0F172A)

private val DarkColorScheme = darkColorScheme(
    primary = GoldPrimary,
    onPrimary = Color(0xFF081022),
    primaryContainer = DarkNavyContainer,
    onPrimaryContainer = GoldAccent,
    secondary = GoldAccent,
    onSecondary = Color(0xFF081022),
    background = DarkNavyBackground,
    onBackground = Color(0xFFF1F5F9),
    surface = DarkNavySurface,
    onSurface = Color(0xFFF1F5F9),
    surfaceVariant = DarkNavyContainer,
    onSurfaceVariant = Color(0xFF94A3B8),
    outline = Color(0xFF23355E)
)

private val LightColorScheme = lightColorScheme(
    primary = NavyPrimaryLight,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFFEF3C7),
    onPrimaryContainer = Color(0xFF92400E),
    secondary = AmberDeep,
    onSecondary = Color.White,
    background = LightCanvas,
    onBackground = Color(0xFF0F172A),
    surface = LightSurface,
    onSurface = Color(0xFF0F172A),
    surfaceVariant = LightSurfaceVariant,
    onSurfaceVariant = Color(0xFF475569),
    outline = Color(0xFFE2E8F0)
)

@Composable
fun FinanceLedgerTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}`,
  },
  {
    filename: 'Models.kt',
    packagePath: 'model/Models.kt',
    description: 'نماذج البيانات الوهمية للحسابات والفواتير والنشاطات ومسارات التنقل',
    code: `package com.finance.offlineledger.model

enum class BottomNavTab(val route: String, val label: String) {
    HOME("home", "الرئيسية"),
    INFO("info", "المعلومات"),
    ACCOUNTS("accounts", "الحسابات"),
    INVOICES("invoices", "الفواتير"),
    SETTINGS("settings", "الإعدادات")
}

enum class AccountStatus(val label: String) {
    SETTLED("خالص"),
    REMAINING("متبقي")
}

data class AccountItem(
    val id: String,
    val personName: String,
    val totalDelivered: Double,
    val totalInvoices: Double,
    val remaining: Double,
    val debt: Double,
    val status: AccountStatus
)

data class InvoiceItem(
    val id: String,
    val invoiceNumber: String,
    val personName: String,
    val amount: Double,
    val date: String,
    val notes: String,
    val hasAttachedDocument: Boolean = false
)

data class ActivityItem(
    val id: String,
    val title: String,
    val subtitle: String,
    val timestamp: String
)`,
  },
  {
    filename: 'MockData.kt',
    packagePath: 'data/MockData.kt',
    description: 'بيانات تجريبية محلية للعمل بالكامل بدون إنترنت (Offline Mock Data)',
    code: `package com.finance.offlineledger.data

import com.finance.offlineledger.model.*

object MockData {
    fun calculateAccountItem(
        id: String,
        personName: String,
        totalDelivered: Double,
        totalInvoices: Double
    ): AccountItem {
        val safeDelivered = maxOf(totalDelivered, 0.0)
        val safeInvoices = maxOf(totalInvoices, 0.0)
        val remaining = maxOf(safeDelivered - safeInvoices, 0.0)
        val debt = maxOf(safeInvoices - safeDelivered, 0.0)
        val status = if (debt == 0.0) AccountStatus.SETTLED else AccountStatus.REMAINING
        return AccountItem(
            id = id,
            personName = personName,
            totalDelivered = safeDelivered,
            totalInvoices = safeInvoices,
            remaining = remaining,
            debt = debt,
            status = status
        )
    }

    val initialAccounts = listOf(
        calculateAccountItem("1", "شركة النخبة للتجارة العامة", 45000.0, 45000.0),
        calculateAccountItem("2", "مؤسسة الرؤية للمقاولات", 28500.0, 36000.0),
        calculateAccountItem("3", "عبدالله بن خالد السبيعي", 19200.0, 24000.0),
        calculateAccountItem("4", "متجر الأفق الإلكتروني", 35000.0, 32000.0),
        calculateAccountItem("5", "سعيد محمد القحطاني", 14000.0, 21500.0)
    )

    val initialInvoices = listOf(
        InvoiceItem("101", "INV-2026-084", "شركة النخبة للتجارة العامة", 15000.0, "2026-11-27", "دفعة نهائية", true),
        InvoiceItem("102", "INV-2026-083", "مؤسسة الرؤية للمقاولات", 18500.0, "2026-11-26", "المرحلة الثانية", true),
        InvoiceItem("103", "INV-2026-082", "عبدالله بن خالد السبيعي", 9200.0, "2026-11-24", "طلبية جملة", false)
    )

    val initialActivities = listOf(
        ActivityItem("a1", "تم إضافة حساب جديد", "شركة النخبة للتجارة العامة", "منذ 15 دقيقة"),
        ActivityItem("a2", "تم إنشاء فاتورة", "فاتورة رقم INV-2026-084 بقيمة 15,000 ر.س", "منذ ساعة"),
        ActivityItem("a3", "تم تحديث دفعة مالية", "مؤسسة الرؤية للمقاولات", "أمس")
    )
}`,
  },
  {
    filename: 'LoginScreen.kt',
    packagePath: 'ui/screens/LoginScreen.kt',
    description: 'شاشة تسجيل الدخول (admin / 1234) بتصميم Material 3 أنيق',
    code: `package com.finance.offlineledger.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp

@Composable
fun LoginScreen(
    expectedUsername: String,
    expectedPassword: String,
    onLoginSuccess: () -> Unit
) {
    var username by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = MaterialTheme.colorScheme.background
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = "نظام إدارة الحسابات والمبيعات",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onBackground
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "تسجيل الدخول للعمل بدون إنترنت",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            Spacer(modifier = Modifier.height(32.dp))

            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    OutlinedTextField(
                        value = username,
                        onValueChange = { username = it; errorMessage = null },
                        label = { Text("اسم المستخدم") },
                        leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    OutlinedTextField(
                        value = password,
                        onValueChange = { password = it; errorMessage = null },
                        label = { Text("كلمة المرور") },
                        leadingIcon = { Icon(Icons.Default.Lock, contentDescription = null) },
                        visualTransformation = PasswordVisualTransformation(),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )

                    if (errorMessage != null) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(
                            text = errorMessage!!,
                            color = MaterialTheme.colorScheme.error,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }

                    Spacer(modifier = Modifier.height(24.dp))
                    Button(
                        onClick = {
                            if (username.trim() == expectedUsername && password == expectedPassword) {
                                onLoginSuccess()
                            } else {
                                errorMessage = "بيانات الدخول غير صحيحة (جرب admin / 1234)"
                            }
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp),
                        shape = RoundedCornerShape(14.dp)
                    ) {
                        Text("دخول", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}`,
  },
  {
    filename: 'HomeScreen.kt',
    packagePath: 'ui/screens/HomeScreen.kt',
    description: 'الشاشة الرئيسية: الترحيب، الوقت والتاريخ، زر التحديث، الأزرار السريعة، وآخر النشاطات',
    code: `package com.finance.offlineledger.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.finance.offlineledger.model.ActivityItem
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun HomeScreen(
    username: String,
    activities: List<ActivityItem>,
    onRefresh: () -> Unit,
    onAddAccountClick: () -> Unit,
    onCreateInvoiceClick: () -> Unit
) {
    val currentDateTime = remember {
        SimpleDateFormat("EEEE، d MMMM yyyy · hh:mm a", Locale("ar")).format(Date())
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "مرحباً، $username",
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = currentDateTime,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                IconButton(onClick = onRefresh) {
                    Icon(
                        imageVector = Icons.Default.Refresh,
                        contentDescription = "تحديث",
                        tint = MaterialTheme.colorScheme.primary
                    )
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Button(
                    onClick = onAddAccountClick,
                    modifier = Modifier
                        .weight(1f)
                        .height(54.dp),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Icon(Icons.Default.Add, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text("إضافة حساب")
                }
                OutlinedButton(
                    onClick = onCreateInvoiceClick,
                    modifier = Modifier
                        .weight(1f)
                        .height(54.dp),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Icon(Icons.Default.ReceiptLong, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text("إنشاء فاتورة")
                }
            }
        }

        item {
            Text(
                text = "آخر النشاطات",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold
            )
        }

        items(activities, key = { it.id }) { item ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(text = item.title, fontWeight = FontWeight.SemiBold)
                        Text(
                            text = item.timestamp,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = item.subtitle,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}`,
  },
  {
    filename: 'InformationScreen.kt',
    packagePath: 'ui/screens/InformationScreen.kt',
    description: 'شاشة المعلومات والاحصائيات: 4 بطاقات إحصائية + رسم بياني لتوزيع المبالغ',
    code: `package com.finance.offlineledger.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.finance.offlineledger.model.AccountItem

@Composable
fun InformationScreen(accounts: List<AccountItem>, invoiceCount: Int) {
    val totalReceived = accounts.sumOf { maxOf(it.totalDelivered, 0.0) }
    val totalInvoicesAmount = accounts.sumOf { maxOf(it.totalInvoices, 0.0) }
    val totalRemaining = accounts.sumOf { maxOf(it.totalDelivered - it.totalInvoices, 0.0) }
    val totalDebt = accounts.sumOf { maxOf(it.totalInvoices - it.totalDelivered, 0.0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = "ملخص المعلومات والإحصائيات",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold
        )

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            StatCard("إجمالي المبالغ المستلمة", "\${String.format("%,d", totalReceived.toInt())} ر.س", Modifier.weight(1f))
            StatCard("إجمالي الفواتير", "\${String.format("%,d", totalInvoicesAmount.toInt())} ر.س", Modifier.weight(1f))
        }
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            StatCard("إجمالي المتبقي", "\${String.format("%,d", totalRemaining.toInt())} ر.س", Modifier.weight(1f))
            StatCard("عدد الحسابات", "\${accounts.size} حساب · الدين \${String.format("%,d", totalDebt.toInt())} ر.س", Modifier.weight(1f))
        }

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("توزيع المبالغ (بياني)", fontWeight = FontWeight.SemiBold)
                Spacer(Modifier.height(16.dp))
                val primaryColor = MaterialTheme.colorScheme.primary
                val secondaryColor = MaterialTheme.colorScheme.secondary
                val outlineColor = MaterialTheme.colorScheme.outline

                Canvas(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(160.dp)
                ) {
                    val maxVal = maxOf(totalInvoicesAmount, totalReceived, 1.0).toFloat()
                    val barWidth = size.width / 5f
                    val receivedHeight = (totalReceived.toFloat() / maxVal) * size.height
                    val debtOrRemainingHeight = (maxOf(totalDebt, totalRemaining).toFloat() / maxVal) * size.height

                    drawRoundRect(
                        color = primaryColor,
                        topLeft = Offset(barWidth * 0.8f, size.height - receivedHeight),
                        size = Size(barWidth, receivedHeight),
                        cornerRadius = CornerRadius(16f, 16f)
                    )
                    drawRoundRect(
                        color = secondaryColor,
                        topLeft = Offset(barWidth * 2.5f, size.height - debtOrRemainingHeight),
                        size = Size(barWidth, debtOrRemainingHeight),
                        cornerRadius = CornerRadius(16f, 16f)
                    )
                    drawLine(
                        color = outlineColor,
                        start = Offset(0f, size.height),
                        end = Offset(size.width, size.height),
                        strokeWidth = 2f
                    )
                }
            }
        }
    }
}

@Composable
private fun StatCard(title: String, value: String, modifier: Modifier = Modifier) {
    Card(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(text = title, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(8.dp))
            Text(text = value, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
        }
    }
}`,
  },
  {
    filename: 'AccountsScreen.kt',
    packagePath: 'ui/screens/AccountsScreen.kt',
    description: 'شاشة الحسابات: جدول منظم + عمود إدارة أقصى اليسار (إضافة، تعديل، حذف) + زر عائم لإضافة حساب',
    code: `package com.finance.offlineledger.ui.screens

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.finance.offlineledger.model.AccountItem
import com.finance.offlineledger.model.AccountStatus

@Composable
fun AccountsScreen(
    accounts: List<AccountItem>,
    onAddAccount: (AccountItem) -> Unit,
    onUpdateAccount: (AccountItem) -> Unit,
    onDeleteAccount: (AccountItem) -> Unit
) {
    var showAddDialog by remember { mutableStateOf(false) }
    var selectedAccount by remember { mutableStateOf<AccountItem?>(null) }
    var activeAction by remember { mutableStateOf<String?>(null) } // "add_data" | "edit" | "delete"

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showAddDialog = true },
                containerColor = MaterialTheme.colorScheme.primary
            ) {
                Icon(Icons.Default.Add, contentDescription = "إضافة حساب")
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(16.dp)
        ) {
            Text("جدول الحسابات", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(12.dp))

            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(accounts, key = { it.id }) { acc ->
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                    ) {
                        Column(modifier = Modifier.fillMaxWidth().padding(14.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = acc.personName,
                                        style = MaterialTheme.typography.titleSmall,
                                        fontWeight = FontWeight.Bold
                                    )
                                    Text(
                                        text = acc.status.label,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.primary
                                    )
                                }
                                TextButton(onClick = {
                                    selectedAccount = acc
                                    activeAction = "menu"
                                }) {
                                    Icon(imageVector = Icons.Default.MoreVert, contentDescription = "خيارات")
                                    Spacer(Modifier.width(4.dp))
                                    Text("خيارات")
                                }
                            }
                            HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp), thickness = 0.5.dp)
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                MetricMini("المسلم", "\${acc.totalDelivered.toInt()} ر.س")
                                MetricMini("الفواتير", "\${acc.totalInvoices.toInt()} ر.س")
                                MetricMini("المتبقي", "\${maxOf(acc.totalDelivered - acc.totalInvoices, 0.0).toInt()} ر.س")
                                MetricMini("الدين", "\${maxOf(acc.totalInvoices - acc.totalDelivered, 0.0).toInt()} ر.س")
                            }
                        }
                    }
                }
            }
        }
    }

    if (showAddDialog) {
        AccountFormDialog(
            title = "إضافة حساب جديد",
            initialName = "",
            initialDelivered = "",
            initialInvoices = "",
            onDismiss = { showAddDialog = false },
            onSave = { name, delivered, invoices ->
                val remaining = maxOf(delivered - invoices, 0.0)
                val debt = maxOf(invoices - delivered, 0.0)
                onAddAccount(
                    AccountItem(
                        id = System.currentTimeMillis().toString(),
                        personName = name,
                        totalDelivered = delivered,
                        totalInvoices = invoices,
                        remaining = remaining,
                        debt = debt,
                        status = if (debt == 0.0) AccountStatus.SETTLED else AccountStatus.REMAINING
                    )
                )
                showAddDialog = false
            }
        )
    }

    val target = selectedAccount
    if (target != null && activeAction == "menu") {
        AlertDialog(
            onDismissRequest = { selectedAccount = null; activeAction = null },
            title = { Text(target.personName) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { activeAction = "add_data" },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("إضافة (دفعة أو فاتورة للشخص)") }
                    OutlinedButton(
                        onClick = { activeAction = "edit" },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("تعديل بيانات الشخص") }
                    TextButton(
                        onClick = { activeAction = "delete" },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("حذف الحساب", color = MaterialTheme.colorScheme.error) }
                }
            },
            confirmButton = {},
            dismissButton = {
                TextButton(onClick = { selectedAccount = null; activeAction = null }) { Text("إغلاق") }
            }
        )
    }

    if (target != null && activeAction == "add_data") {
        AccountFormDialog(
            title = "إضافة بيانات لـ \${target.personName}",
            initialName = target.personName,
            initialDelivered = "0",
            initialInvoices = "0",
            isNameEditable = false,
            onDismiss = { selectedAccount = null; activeAction = null },
            onSave = { _, addDelivered, addInvoices ->
                val newInvoices = target.totalInvoices + addInvoices
                val newDelivered = target.totalDelivered + addDelivered
                val remaining = maxOf(newDelivered - newInvoices, 0.0)
                val debt = maxOf(newInvoices - newDelivered, 0.0)
                onUpdateAccount(
                    target.copy(
                        totalDelivered = newDelivered,
                        totalInvoices = newInvoices,
                        remaining = remaining,
                        debt = debt,
                        status = if (debt == 0.0) AccountStatus.SETTLED else AccountStatus.REMAINING
                    )
                )
                selectedAccount = null
                activeAction = null
            }
        )
    }

    if (target != null && activeAction == "edit") {
        AccountFormDialog(
            title = "تعديل بيانات الشخص",
            initialName = target.personName,
            initialDelivered = target.totalDelivered.toInt().toString(),
            initialInvoices = target.totalInvoices.toInt().toString(),
            onDismiss = { selectedAccount = null; activeAction = null },
            onSave = { name, delivered, invoices ->
                val remaining = maxOf(delivered - invoices, 0.0)
                val debt = maxOf(invoices - delivered, 0.0)
                onUpdateAccount(
                    target.copy(
                        personName = name,
                        totalDelivered = delivered,
                        totalInvoices = invoices,
                        remaining = remaining,
                        debt = debt,
                        status = if (debt == 0.0) AccountStatus.SETTLED else AccountStatus.REMAINING
                    )
                )
                selectedAccount = null
                activeAction = null
            }
        )
    }

    if (target != null && activeAction == "delete") {
        AlertDialog(
            onDismissRequest = { selectedAccount = null; activeAction = null },
            title = { Text("تأكيد الحذف") },
            text = { Text("هل تريد حذف حساب \${target.personName}؟") },
            confirmButton = {
                Button(onClick = {
                    onDeleteAccount(target)
                    selectedAccount = null
                    activeAction = null
                }) { Text("حذف") }
            },
            dismissButton = {
                TextButton(onClick = { selectedAccount = null; activeAction = null }) { Text("إلغاء") }
            }
        )
    }
}

@Composable
private fun MetricMini(label: String, value: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Text(
            text = value,
            style = MaterialTheme.typography.bodySmall,
            fontWeight = FontWeight.Bold
        )
    }
}

@Composable
private fun AccountFormDialog(
    title: String,
    initialName: String,
    initialDelivered: String,
    initialInvoices: String,
    isNameEditable: Boolean = true,
    onDismiss: () -> Unit,
    onSave: (String, Double, Double) -> Unit
) {
    var name by remember { mutableStateOf(initialName) }
    var delivered by remember { mutableStateOf(initialDelivered) }
    var invoices by remember { mutableStateOf(initialInvoices) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                if (isNameEditable) {
                    OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("اسم الشخص") })
                }
                OutlinedTextField(value = invoices, onValueChange = { invoices = it }, label = { Text("إجمالي الفواتير") })
                OutlinedTextField(value = delivered, onValueChange = { delivered = it }, label = { Text("المبالغ المسلمة") })
            }
        },
        confirmButton = {
            Button(onClick = {
                if (name.isNotBlank()) {
                    onSave(name.trim(), delivered.toDoubleOrNull() ?: 0.0, invoices.toDoubleOrNull() ?: 0.0)
                }
            }) { Text("حفظ") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("إلغاء") } }
    )
}`,
  },
  {
    filename: 'InvoicesScreen.kt',
    packagePath: 'ui/screens/InvoicesScreen.kt',
    description: 'شاشة الفواتير + إنشاء فاتورة مع زر إرفاق مستند يفتح خيار التقاط صورة وتشغيل كاميرا الأندرويد',
    code: `package com.finance.offlineledger.ui.screens

import android.graphics.Bitmap
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AttachFile
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.finance.offlineledger.model.AccountItem
import com.finance.offlineledger.model.InvoiceItem

@Composable
fun InvoicesScreen(
    invoices: List<InvoiceItem>,
    accounts: List<AccountItem>,
    onCreateInvoice: (InvoiceItem) -> Unit
) {
    var showCreateScreen by remember { mutableStateOf(false) }

    if (showCreateScreen) {
        CreateInvoiceScreen(
            accounts = accounts,
            onCancel = { showCreateScreen = false },
            onSave = { person, amount, notes, hasDoc ->
                onCreateInvoice(
                    InvoiceItem(
                        id = System.currentTimeMillis().toString(),
                        invoiceNumber = "INV-2026-\${(100..999).random()}",
                        personName = person,
                        amount = amount,
                        date = "2026-11-27",
                        notes = notes,
                        hasAttachedDocument = hasDoc
                    )
                )
                showCreateScreen = false
            }
        )
        return
    }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showCreateScreen = true },
                containerColor = MaterialTheme.colorScheme.primary
            ) {
                Icon(Icons.Default.Add, contentDescription = "إنشاء فاتورة")
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                Text("قائمة الفواتير", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            }
            items(invoices, key = { it.id }) { inv ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(inv.invoiceNumber, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                            Text("\${inv.amount.toInt()} ر.س", fontWeight = FontWeight.SemiBold)
                        }
                        Spacer(Modifier.height(4.dp))
                        Text(inv.personName)
                        if (inv.hasAttachedDocument) {
                            Text("مرفق: مستند مصور", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.secondary)
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun CreateInvoiceScreen(
    accounts: List<AccountItem>,
    onCancel: () -> Unit,
    onSave: (String, Double, String, Boolean) -> Unit
) {
    var person by remember { mutableStateOf("") }
    var expanded by remember { mutableStateOf(false) }
    var amount by remember { mutableStateOf("") }
    var notes by remember { mutableStateOf("") }
    var showAttachMenu by remember { mutableStateOf(false) }
    var capturedBitmap by remember { mutableStateOf<Bitmap?>(null) }

    val cameraLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.TakePicturePreview()
    ) { bitmap ->
        if (bitmap != null) {
            capturedBitmap = bitmap
        }
    }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("إنشاء فاتورة جديدة", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        ExposedDropdownMenuBox(
            expanded = expanded,
            onExpandedChange = { expanded = !expanded }
        ) {
            OutlinedTextField(
                value = person,
                onValueChange = { person = it; expanded = true },
                label = { Text("اسم العميل أو الحساب") },
                trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
                modifier = Modifier.menuAnchor().fillMaxWidth()
            )
            ExposedDropdownMenu(
                expanded = expanded,
                onDismissRequest = { expanded = false }
            ) {
                accounts.forEach { acc ->
                    DropdownMenuItem(
                        text = { Text(acc.personName) },
                        onClick = {
                            person = acc.personName
                            expanded = false
                        }
                    )
                }
            }
        }
        OutlinedTextField(value = amount, onValueChange = { amount = it }, label = { Text("المبلغ") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = notes, onValueChange = { notes = it }, label = { Text("ملاحظات") }, modifier = Modifier.fillMaxWidth())

        OutlinedButton(
            onClick = { showAttachMenu = !showAttachMenu },
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Icon(Icons.Default.AttachFile, contentDescription = null)
            Spacer(Modifier.width(8.dp))
            Text(if (capturedBitmap != null) "تم إرفاق صورة المستند" else "إرفاق مستند")
        }

        if (showAttachMenu) {
            Button(
                onClick = {
                    showAttachMenu = false
                    cameraLauncher.launch(null)
                },
                modifier = Modifier.fillMaxWidth().height(50.dp),
                shape = RoundedCornerShape(14.dp)
            ) {
                Icon(Icons.Default.CameraAlt, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text("التقاط صورة")
            }
        }

        capturedBitmap?.let { bmp ->
            Image(
                bitmap = bmp.asImageBitmap(),
                contentDescription = "صورة المستند الملتقطة",
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(150.dp)
                    .clip(RoundedCornerShape(14.dp))
            )
        }

        Spacer(Modifier.weight(1f))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            OutlinedButton(onClick = onCancel, modifier = Modifier.weight(1f)) { Text("إلغاء") }
            Button(
                onClick = { if (person.isNotBlank()) onSave(person, amount.toDoubleOrNull() ?: 0.0, notes, capturedBitmap != null) },
                modifier = Modifier.weight(1f)
            ) { Text("حفظ الفاتورة") }
        }
    }
}`,
  },
  {
    filename: 'SettingsScreen.kt',
    packagePath: 'ui/screens/SettingsScreen.kt',
    description: 'شاشة الإعدادات: تغيير البيانات، الوضع الليلي/النهاري، شاشة فرعية لتصدير PDF و Excel، وحول التطبيق',
    code: `package com.finance.offlineledger.ui.screens

import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Info
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.finance.offlineledger.model.AccountItem
import com.finance.offlineledger.model.InvoiceItem

@Composable
fun SettingsScreen(
    currentUsername: String,
    accounts: List<AccountItem>,
    invoices: List<InvoiceItem>,
    isDarkTheme: Boolean,
    onToggleTheme: (Boolean) -> Unit,
    onUpdateCredentials: (String, String) -> Unit
) {
    val context = LocalContext.current
    var showExportSubScreen by remember { mutableStateOf(false) }
    var showAboutDialog by remember { mutableStateOf(false) }
    var exportStatus by remember { mutableStateOf<String?>(null) }
    var newUsername by remember { mutableStateOf(currentUsername) }
    var newPassword by remember { mutableStateOf("") }

    val pdfLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.CreateDocument("application/pdf")
    ) { uri ->
        uri?.let { targetUri ->
            val pdfDocument = PdfDocument()
            val pageInfo = PdfDocument.PageInfo.Builder(595, 842, 1).create()
            val page = pdfDocument.startPage(pageInfo)
            val paint = Paint().apply { textSize = 14f }
            var yPos = 48f
            page.canvas.drawText("تقرير الحسابات والمبيعات (ر.س)", 40f, yPos, paint)
            yPos += 28f
            accounts.forEach { acc ->
                val remaining = maxOf(acc.totalDelivered - acc.totalInvoices, 0.0).toInt()
                val debt = maxOf(acc.totalInvoices - acc.totalDelivered, 0.0).toInt()
                page.canvas.drawText(
                    "\${acc.personName} | المسلم: \${acc.totalDelivered.toInt()} | الفواتير: \${acc.totalInvoices.toInt()} | المتبقي: $remaining | الدين: $debt",
                    40f,
                    yPos,
                    paint
                )
                yPos += 24f
            }
            pdfDocument.finishPage(page)
            context.contentResolver.openOutputStream(targetUri)?.use { out ->
                pdfDocument.writeTo(out)
            }
            pdfDocument.close()
            exportStatus = "تم تصدير تقرير PDF بنجاح"
        }
    }

    val excelCsvLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.CreateDocument("text/csv")
    ) { uri ->
        uri?.let { targetUri ->
            val csvBuilder = StringBuilder("\uFEFF")
            csvBuilder.appendLine("اسم الشخص,المسلم (ر.س),الفواتير (ر.س),المتبقي (ر.س),الدين (ر.س),الحالة")
            accounts.forEach { acc ->
                val remaining = maxOf(acc.totalDelivered - acc.totalInvoices, 0.0).toInt()
                val debt = maxOf(acc.totalInvoices - acc.totalDelivered, 0.0).toInt()
                csvBuilder.appendLine("\${acc.personName},\${acc.totalDelivered.toInt()},\${acc.totalInvoices.toInt()},$remaining,$debt,\${acc.status.label}")
            }
            csvBuilder.appendLine()
            csvBuilder.appendLine("رقم الفاتورة,العميل,المبلغ (ر.س),التاريخ,ملاحظات")
            invoices.forEach { inv ->
                csvBuilder.appendLine("\${inv.invoiceNumber},\${inv.personName},\${inv.amount.toInt()},\${inv.date},\${inv.notes}")
            }
            context.contentResolver.openOutputStream(targetUri)?.use { out ->
                out.write(csvBuilder.toString().toByteArray(Charsets.UTF_8))
            }
            exportStatus = "تم تصدير ملف Excel بنجاح"
        }
    }

    if (showExportSubScreen) {
        Column(
            modifier = Modifier.fillMaxSize().padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Text("تصدير البيانات", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Button(
                onClick = { pdfLauncher.launch("تقرير_الحسابات_والمبيعات.pdf") },
                modifier = Modifier.fillMaxWidth().height(56.dp),
                shape = RoundedCornerShape(14.dp)
            ) {
                Icon(Icons.Default.Download, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text("تصدير PDF")
            }
            OutlinedButton(
                onClick = { excelCsvLauncher.launch("تقرير_الحسابات_والمبيعات.csv") },
                modifier = Modifier.fillMaxWidth().height(56.dp),
                shape = RoundedCornerShape(14.dp)
            ) {
                Icon(Icons.Default.Download, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text("تصدير Excel")
            }
            exportStatus?.let { msg ->
                Text(msg, color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.bodySmall)
            }
            Spacer(Modifier.weight(1f))
            TextButton(onClick = { showExportSubScreen = false }) { Text("رجوع للإعدادات") }
        }
        return
    }

    Column(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("الإعدادات", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)

        Card(shape = RoundedCornerShape(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("الوضع الليلي")
                Switch(checked = isDarkTheme, onCheckedChange = onToggleTheme)
            }
        }

        Card(shape = RoundedCornerShape(16.dp)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("تغيير اسم المستخدم وكلمة المرور", fontWeight = FontWeight.SemiBold)
                OutlinedTextField(value = newUsername, onValueChange = { newUsername = it }, label = { Text("اسم المستخدم الجديد") }, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = newPassword, onValueChange = { newPassword = it }, label = { Text("كلمة المرور الجديدة") }, modifier = Modifier.fillMaxWidth())
                Button(
                    onClick = { if (newUsername.isNotBlank() && newPassword.isNotBlank()) onUpdateCredentials(newUsername, newPassword) },
                    modifier = Modifier.fillMaxWidth()
                ) { Text("تحديث البيانات") }
            }
        }

        OutlinedButton(
            onClick = { showExportSubScreen = true },
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text("تصدير البيانات")
        }

        TextButton(
            onClick = { showAboutDialog = true },
            modifier = Modifier.fillMaxWidth()
        ) {
            Icon(Icons.Default.Info, contentDescription = null)
            Spacer(Modifier.width(6.dp))
            Text("حول التطبيق")
        }
    }

    if (showAboutDialog) {
        AlertDialog(
            onDismissRequest = { showAboutDialog = false },
            title = { Text("حول التطبيق") },
            text = { Text("نظام إدارة الحسابات والمبيعات — يعمل بالكامل بدون إنترنت (Offline).\\nمصمم التطبيق: المهندس /فاضل السوادي") },
            confirmButton = { TextButton(onClick = { showAboutDialog = false }) { Text("إغلاق") } }
        )
    }
}`,
  },
  {
    filename: 'MainActivity.kt',
    packagePath: 'MainActivity.kt',
    description: 'نقطة الدخول الرئيسية مع شريط التنقل السفلي Material 3 ودعم RTL الكامل',
    code: `package com.finance.offlineledger

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import com.finance.offlineledger.data.MockData
import com.finance.offlineledger.model.BottomNavTab
import com.finance.offlineledger.ui.screens.*
import com.finance.offlineledger.ui.theme.FinanceLedgerTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            var isDarkTheme by remember { mutableStateOf(true) }
            var isLoggedIn by remember { mutableStateOf(false) }
            var username by remember { mutableStateOf("admin") }
            var password by remember { mutableStateOf("1234") }
            var currentTab by remember { mutableStateOf(BottomNavTab.HOME) }

            var accounts by remember { mutableStateOf(MockData.initialAccounts) }
            var invoices by remember { mutableStateOf(MockData.initialInvoices) }
            var activities by remember { mutableStateOf(MockData.initialActivities) }

            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                FinanceLedgerTheme(darkTheme = isDarkTheme) {
                    if (!isLoggedIn) {
                        LoginScreen(
                            expectedUsername = username,
                            expectedPassword = password,
                            onLoginSuccess = { isLoggedIn = true }
                        )
                    } else {
                        Scaffold(
                            bottomBar = {
                                NavigationBar {
                                    BottomNavTab.entries.forEach { tab ->
                                        val icon = when (tab) {
                                            BottomNavTab.HOME -> Icons.Default.Home
                                            BottomNavTab.INFO -> Icons.Default.BarChart
                                            BottomNavTab.ACCOUNTS -> Icons.Default.AccountBalanceWallet
                                            BottomNavTab.INVOICES -> Icons.Default.ReceiptLong
                                            BottomNavTab.SETTINGS -> Icons.Default.Settings
                                        }
                                        NavigationBarItem(
                                            selected = currentTab == tab,
                                            onClick = { currentTab = tab },
                                            icon = { Icon(icon, contentDescription = tab.label) },
                                            label = { Text(tab.label) }
                                        )
                                    }
                                }
                            }
                        ) { innerPadding ->
                            Box(modifier = Modifier.padding(innerPadding)) {
                                when (currentTab) {
                                    BottomNavTab.HOME -> HomeScreen(
                                        username = username,
                                        activities = activities,
                                        onRefresh = { /* تحديث الحالة المحلية */ },
                                        onAddAccountClick = { currentTab = BottomNavTab.ACCOUNTS },
                                        onCreateInvoiceClick = { currentTab = BottomNavTab.INVOICES }
                                    )
                                    BottomNavTab.INFO -> InformationScreen(accounts, invoices.size)
                                    BottomNavTab.ACCOUNTS -> AccountsScreen(
                                        accounts = accounts,
                                        onAddAccount = { newAcc -> accounts = listOf(newAcc) + accounts },
                                        onUpdateAccount = { updated ->
                                            accounts = accounts.map { if (it.id == updated.id) updated else it }
                                        },
                                        onDeleteAccount = { removed ->
                                            accounts = accounts.filterNot { it.id == removed.id }
                                        }
                                    )
                                    BottomNavTab.INVOICES -> InvoicesScreen(invoices, accounts) { newInv ->
                                        invoices = listOf(newInv) + invoices
                                        accounts = accounts.map { acc ->
                                            if (acc.personName.trim() == newInv.personName.trim()) {
                                                val nextInvoices = acc.totalInvoices + newInv.amount
                                                MockData.calculateAccountItem(
                                                    id = acc.id,
                                                    personName = acc.personName,
                                                    totalDelivered = acc.totalDelivered,
                                                    totalInvoices = nextInvoices
                                                )
                                            } else acc
                                        }
                                    }
                                    BottomNavTab.SETTINGS -> SettingsScreen(
                                        currentUsername = username,
                                        accounts = accounts,
                                        invoices = invoices,
                                        isDarkTheme = isDarkTheme,
                                        onToggleTheme = { isDarkTheme = it },
                                        onUpdateCredentials = { u, p -> username = u; password = p }
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}`,
  },
];
