// PhoneBox interface translations for the Computer system notifications feature.
// See docs/DEVELOPMENT.md for the locale checks. Merged deeply into the other packs like locale-zz-night.js.
function pbComputerNotificationsMerge(prev, extra) {
  const next = { ...prev };
  for (const [lang, pack] of Object.entries(extra)) {
    const old = next[lang] || {};
    next[lang] = {
      ...old,
      ...(pack.strings && { strings: { ...old.strings, ...pack.strings } }),
      ...(pack.catalog && { catalog: { ...old.catalog, ...pack.catalog } }),
    };
  }
  return next;
}
window.PhoneBoxLocaleData = Object.assign(pbComputerNotificationsMerge(window.PhoneBoxLocaleData || {}, {
  "en": {
    "strings": {
      "s.computerNotifications.title": "Computer system notifications",
      "s.computerNotifications.hint": "Mirror the Linux desktop notifications from the applications you choose. The notifications are sent only to your paired phone over the PhoneBox link, shown for the session, and never stored on the phone. Turn on the switch below, then add the applications you want in the allow-list (one app name per line, exact match, case-insensitive).",
      "s.computerNotifications.enable": "Mirror notifications from this computer",
      "s.computerNotifications.allApps": "All applications",
      "s.computerNotifications.allAppsWarning": "Allowing all applications lets every app on this computer send its notifications to your phone. Use the allow-list below to restrict which apps can send notifications.",
      "s.computerNotifications.apps": "Allow-list (app names, one per line)",
      "s.computerNotifications.titleOnly": "Title only (no message body)"
    }
  },
  "tr": {
    "strings": {
      "s.computerNotifications.title": "Bilgisayar sistem bildirimleri",
      "s.computerNotifications.hint": "Seçtiğiniz uygulamaların Linux masaüstü bildirimlerini yansıtın. Bildirimler sadece PhoneBox bağlantısı üzerinden eşleştirilen telefonunuza gönderilir, oturum için gösterilir ve asla telefonunuzda depolanmaz. Aşağıdaki anahtarı açın, ardından izin verilen uygulamalar listesine istediğiniz uygulamaları ekleyin (her satırda bir uygulama adı, tam eşleşme, büyük/küçük harf duyarsız).",
      "s.computerNotifications.enable": "Bu bilgisayardaki bildirimleri yansıt",
      "s.computerNotifications.allApps": "Tüm uygulamalar",
      "s.computerNotifications.allAppsWarning": "Tüm uygulamalara izin vermek, bu bilgisayardaki her uygulamaya telefonunuza bildirim göndermesine olanak tanır. Hangi uygulamaların bildirim gönderebileceğini sınırlamak için aşağıdaki izin listesi kullanın.",
      "s.computerNotifications.apps": "İzin listesi (uygulama adları, her satırda biri)",
      "s.computerNotifications.titleOnly": "Sadece başlık (mesaj gövdesi olmadan)"
    }
  },
  "de": {
    "strings": {
      "s.computerNotifications.title": "Computersystembenachrichtigungen",
      "s.computerNotifications.hint": "Spiegeln Sie die Linux-Desktopbenachrichtigungen der von Ihnen ausgewählten Anwendungen wider. Die Benachrichtigungen werden nur über die PhoneBox-Verbindung an dein gekoppeltes Telefon gesendet, für die Sitzung angezeigt und nie auf dem Telefon gespeichert. Schalte den Schalter unten ein und füge dann die gewünschten Anwendungen zur Zulassungsliste hinzu (ein Anwendungsname pro Zeile, exakte Übereinstimmung, Groß-/Kleinschreibung wird ignoriert).",
      "s.computerNotifications.enable": "Benachrichtigungen von diesem Computer spiegeln",
      "s.computerNotifications.allApps": "Alle Anwendungen",
      "s.computerNotifications.allAppsWarning": "Wenn alle Anwendungen zugelassen sind, kann jede Anwendung auf diesem Computer ihre Benachrichtigungen an dein Telefon senden. Verwende die folgende Zulassungsliste, um einzuschränken, welche Anwendungen Benachrichtigungen senden können.",
      "s.computerNotifications.apps": "Zulassungsliste (Anwendungsnamen, eine pro Zeile)",
      "s.computerNotifications.titleOnly": "Nur Titel (ohne Nachrichtentext)"
    }
  },
  "fr": {
    "strings": {
      "s.computerNotifications.title": "Notifications du système de l'ordinateur",
      "s.computerNotifications.hint": "Reproduire les notifications de bureau Linux des applications de votre choix. Les notifications ne sont envoyées qu'à votre téléphone appairé via le lien PhoneBox, affichées pour la session et jamais stockées sur le téléphone. Activez l'interrupteur ci-dessous, puis ajoutez les applications souhaitées à la liste autorisée (un nom d'application par ligne, correspondance exacte, insensible à la casse).",
      "s.computerNotifications.enable": "Reproduire les notifications de cet ordinateur",
      "s.computerNotifications.allApps": "Toutes les applications",
      "s.computerNotifications.allAppsWarning": "Autoriser toutes les applications permet à chaque application de cet ordinateur d'envoyer ses notifications à votre téléphone. Utilisez la liste autorisée ci-dessous pour restreindre les applications pouvant envoyer des notifications.",
      "s.computerNotifications.apps": "Liste autorisée (noms d'applications, un par ligne)",
      "s.computerNotifications.titleOnly": "Titre uniquement (sans corps du message)"
    }
  },
  "es": {
    "strings": {
      "s.computerNotifications.title": "Notificaciones del sistema del ordenador",
      "s.computerNotifications.hint": "Reflejar las notificaciones de escritorio de Linux de las aplicaciones que elijas. Las notificaciones se envían únicamente a tu teléfono emparejado a través del enlace PhoneBox, se muestran para la sesión y nunca se almacenan en el teléfono. Activa el interruptor de abajo y luego agrega las aplicaciones que desees en la lista de permitidos (un nombre de aplicación por línea, coincidencia exacta, mayúsculas y minúsculas no se distinguen).",
      "s.computerNotifications.enable": "Reflejar notificaciones de este ordenador",
      "s.computerNotifications.allApps": "Todas las aplicaciones",
      "s.computerNotifications.allAppsWarning": "Permitir todas las aplicaciones permite que cada aplicación de este ordenador envíe sus notificaciones a tu teléfono. Usa la lista de permitidos a continuación para restringir qué aplicaciones pueden enviar notificaciones.",
      "s.computerNotifications.apps": "Lista de permitidos (nombres de aplicaciones, uno por línea)",
      "s.computerNotifications.titleOnly": "Solo título (sin cuerpo del mensaje)"
    }
  },
  "it": {
    "strings": {
      "s.computerNotifications.title": "Notifiche di sistema del computer",
      "s.computerNotifications.hint": "Rifletti le notifiche desktop Linux delle applicazioni che scegli. Le notifiche vengono inviate solo al tuo telefono abbinato tramite il collegamento PhoneBox, visualizzate per la sessione e mai memorizzate sul telefono. Attiva l'interruttore sottostante, quindi aggiungi le applicazioni desiderate alla lista consentiti (un nome di applicazione per riga, corrispondenza esatta, non distinzione tra maiuscole e minuscole).",
      "s.computerNotifications.enable": "Rifletti notifiche da questo computer",
      "s.computerNotifications.allApps": "Tutte le applicazioni",
      "s.computerNotifications.allAppsWarning": "Consentire tutte le applicazioni permette a ogni applicazione su questo computer di inviare le sue notifiche al tuo telefono. Utilizza l'elenco consentiti qui sotto per limitare quali applicazioni possono inviare notifiche.",
      "s.computerNotifications.apps": "Lista consentiti (nomi delle applicazioni, uno per riga)",
      "s.computerNotifications.titleOnly": "Solo titolo (senza corpo del messaggio)"
    }
  },
  "pt": {
    "strings": {
      "s.computerNotifications.title": "Notificações do sistema do computador",
      "s.computerNotifications.hint": "Espelhe as notificações do ambiente de trabalho Linux dos aplicativos que escolher. As notificações são enviadas apenas para o seu telefone emparelhado através da ligação PhoneBox, mostradas para a sessão e nunca guardadas no telefone. Ative o interruptor abaixo e depois adicione os aplicativos desejados à lista de permissões (um nome de aplicativo por linha, correspondência exata, não sensível a maiúsculas/minúsculas).",
      "s.computerNotifications.enable": "Espelhar notificações deste computador",
      "s.computerNotifications.allApps": "Todas as aplicações",
      "s.computerNotifications.allAppsWarning": "Permitir todas as aplicações permite que todos os aplicativos neste computador enviem as suas notificações para o seu telefone. Use a lista de permissões abaixo para restringir quais aplicativos podem enviar notificações.",
      "s.computerNotifications.apps": "Lista de permissões (nomes de aplicativos, um por linha)",
      "s.computerNotifications.titleOnly": "Apenas título (sem corpo da mensagem)"
    }
  },
  "pt-BR": {
    "strings": {
      "s.computerNotifications.title": "Notificações do sistema do computador",
      "s.computerNotifications.hint": "Espelhe as notificações da área de trabalho Linux dos aplicativos que você escolher. As notificações são enviadas apenas para o seu telefone emparelhado por meio do link PhoneBox, mostradas para a sessão e nunca armazenadas no telefone. Ative o interruptor abaixo e adicione os aplicativos desejados à lista de permissões (um nome de aplicativo por linha, correspondência exata, sem distinção entre maiúsculas e minúsculas).",
      "s.computerNotifications.enable": "Espelhar notificações deste computador",
      "s.computerNotifications.allApps": "Todos os aplicativos",
      "s.computerNotifications.allAppsWarning": "Permitir todos os aplicativos permite que todos os aplicativos neste computador enviem suas notificações para o seu telefone. Use a lista de permissões abaixo para restringir quais aplicativos podem enviar notificações.",
      "s.computerNotifications.apps": "Lista de permissões (nomes de aplicativos, um por linha)",
      "s.computerNotifications.titleOnly": "Apenas título (sem corpo da mensagem)"
    }
  },
  "ro": {
    "strings": {
      "s.computerNotifications.title": "Notificări de sistem de pe computer",
      "s.computerNotifications.hint": "Oglindi notificările desktop Linux de la aplicațiile pe care le alegeți. Notificările sunt trimise doar către telefonul dvs. conectat prin legătura PhoneBox, afișate pentru sesiune și nicicând stocate pe telefon. Activați comutatorul de mai jos, apoi adăugați aplicațiile dorite în lista de permisiuni (un nume de aplicație pe linie, potrivire exactă, ne nederanjat de majuscule).",
      "s.computerNotifications.enable": "Oglindi notificările de pe acest computer",
      "s.computerNotifications.allApps": "Toate aplicațiile",
      "s.computerNotifications.allAppsWarning": "Permițând toate aplicațiile, orice aplicație de pe acest computer își poate trimite notificările către telefonul dvs. Utilizați lista de permisiuni de mai jos pentru a restrânge care aplicații pot trimite notificări.",
      "s.computerNotifications.apps": "Listă de permisiuni (nume aplicații, câte unul pe linie)",
      "s.computerNotifications.titleOnly": "Doar titlu (fără corpul mesajului)"
    }
  },
  "nl": {
    "strings": {
      "s.computerNotifications.title": "Computersysteemnotificaties",
      "s.computerNotifications.hint": "Weerspiegel Linux-desktopmeldingen van de door u gekozen applicaties. De meldingen worden alleen naar uw gekoppelde telefoon gestuurd via de PhoneBox-verbinding, getoond voor de sessie en nooit opgeslagen op de telefoon. Zet de schakelaar hieronder aan en voeg vervolgens de gewenste applicaties toe aan de toegangslijst (één applicatienaam per regel, exacte overeenkomst, hoofdlettergevoeligheid wordt genegeerd).",
      "s.computerNotifications.enable": "Meldingen van deze computer weerspiegelen",
      "s.computerNotifications.allApps": "Alle applicaties",
      "s.computerNotifications.allAppsWarning": "Als alle applicaties zijn toegestaan, kan elke applicatie op deze computer zijn meldingen naar uw telefoon sturen. Gebruik de onderstaande toegangslijst om te beperken welke applicaties meldingen kunnen verzenden.",
      "s.computerNotifications.apps": "Toegestane lijst (applicatienamen, één per regel)",
      "s.computerNotifications.titleOnly": "Alleen titel (geen berichtlichaam)"
    }
  },
  "pl": {
    "strings": {
      "s.computerNotifications.title": "Powiadomienia systemowe komputera",
      "s.computerNotifications.hint": "Odbijaj powiadomienia pulpitu Linux z wybranych aplikacji. Powiadomienia są wysyłane tylko do sparowanego telefonu przez połączenie PhoneBox, wyświetlane dla sesji i nigdy nie są zapisywane na telefonie. Włącz przełącznik poniżej, a następnie dodaj żądane aplikacje do listy dozwolonych (jedna nazwa aplikacji w wersji, dopasowanie dokładne, rozróżnianie wielkości liter).",
      "s.computerNotifications.enable": "Odbij powiadomienia z tego komputera",
      "s.computerNotifications.allApps": "Wszystkie aplikacje",
      "s.computerNotifications.allAppsWarning": "Zezwolenie na wszystkie aplikacje pozwala każdej aplikacji na tym komputerze wysyłać swoje powiadomienia do telefonu. Użyj listy dozwolonych poniżej, aby ograniczyć, które aplikacje mogą wysyłać powiadomienia.",
      "s.computerNotifications.apps": "Lista dozwolonych (nazwy aplikacji, jedna na linię)",
      "s.computerNotifications.titleOnly": "Tylko tytuł (bez treści wiadomości)"
    }
  },
  "ru": {
    "strings": {
      "s.computerNotifications.title": "Системные уведомления компьютера",
      "s.computerNotifications.hint": "Отображайте уведомления рабочего стола Linux из выбранных вами приложений. Уведомления отправляются только на сопряжённый телефон по соединению PhoneBox, отображаются для сеанса и никогда не сохраняются на телефоне. Включите переключатель ниже, затем добавьте нужные приложения в белый список (одно имя приложения на строку, точное соответствие, без учёта регистра).",
      "s.computerNotifications.enable": "Отображать уведомления с этого компьютера",
      "s.computerNotifications.allApps": "Все приложения",
      "s.computerNotifications.allAppsWarning": "Разрешение всех приложений позволяет любому приложению на этом компьютере отправлять свои уведомления на ваш телефон. Используйте белый список ниже, чтобы ограничить, какие приложения могут отправлять уведомления.",
      "s.computerNotifications.apps": "Белый список (имена приложений, одно на строку)",
      "s.computerNotifications.titleOnly": "Только заголовок (без текста сообщения)"
    }
  },
  "el": {
    "strings": {
      "s.computerNotifications.title": "Ειδοποιήσεις συστήματος υπολογιστή",
      "s.computerNotifications.hint": "Αντικατοπτρίστε τις ειδοποιήσεις επιφάνειας εργασίας Linux από τις εφαρμογές που επιλέγετε. Οι ειδοποιήσεις αποστέλλονται μόνο στο συνδεδεμένο τηλέφωνό σας μέσω της σύνδεσης PhoneBox, εμφανίζονται για τη συνεδρία και ποτέ δεν αποθηκεύονται στο τηλέφωνο. Ενεργοποιήστε τον διακόπτη παρακάτω, στη συνέχεια προσθέστε τις επιθυμητές εφαρμογές στη λίστα επιτρεπόμενων (ένα όνομα εφαρμογής ανά γραμμή, ακριβής αντιστοιχία, χωρίς διάκριση πεζών/κεφαλαίων).",
      "s.computerNotifications.enable": "Αντικατοπτρίστε ειδοποιήσεις από αυτόν τον υπολογιστή",
      "s.computerNotifications.allApps": "Όλες οι εφαρμογές",
      "s.computerNotifications.allAppsWarning": "Η επιτρεπόμενη όλων των εφαρμογών επιτρέπει σε κάθε εφαρμογή σε αυτόν τον υπολογιστή να στέλνει τις ειδοποιήσεις της στο τηλέφωνό σας. Χρησιμοποιήστε την παρακάτω λίστα επιτρεπόμενων για να περιορίσετε ποιες εφαρμογές μπορούν να στέλνουν ειδοποιήσεις.",
      "s.computerNotifications.apps": "Λίστα επιτρεπόμενων (ονόματα εφαρμογών, ένα ανά γραμμή)",
      "s.computerNotifications.titleOnly": "Μόνο τίτλος (χωρίς κείμενο μηνύματος)"
    }
  },
  "vi": {
    "strings": {
      "s.computerNotifications.title": "Thông báo hệ thống máy tính",
      "s.computerNotifications.hint": "Phản ánh thông báo trên màn hình Linux từ các ứng dụng bạn chọn. Thông báo chỉ được gửi đến điện thoại đã ghép nối của bạn qua liên kết PhoneBox, hiển thị trong phiên và không bao giờ được lưu trên điện thoại. Bật công tắc bên dưới, sau đó thêm các ứng dụng mong muốn vào danh sách cho phép (một tên ứng dụng trên mỗi dòng, khớp chính xác, không phân biệt chữ hoa/thường).",
      "s.computerNotifications.enable": "Phản ánh thông báo từ máy tính này",
      "s.computerNotifications.allApps": "Tất cả các ứng dụng",
      "s.computerNotifications.allAppsWarning": "Cho phép tất cả các ứng dụng cho phép mọi ứng dụng trên máy tính này gửi thông báo của nó đến điện thoại của bạn. Sử dụng danh sách cho phép bên dưới để hạn chế ứng dụng nào có thể gửi thông báo.",
      "s.computerNotifications.apps": "Danh sách cho phép (tên ứng dụng, một trên mỗi dòng)",
      "s.computerNotifications.titleOnly": "Chỉ tiêu đề (không có nội dung tin nhắn)"
    }
  },
  "zh": {
    "strings": {
      "s.computerNotifications.title": "计算机系统通知",
      "s.computerNotifications.hint": "镜像您选择的应用程序的 Linux 桌面通知。通知仅通过 PhoneBox 链接发送到您配对的手机，在会话中显示，且永不在手机上存储。打开下方的开关，然后将所需应用程序添加到允许列表中（每行一个应用程序名称，精确匹配，不区分大小写）。",
      "s.computerNotifications.enable": "镜像此计算机的通知",
      "s.computerNotifications.allApps": "所有应用程序",
      "s.computerNotifications.allAppsWarning": "允许所有应用程序会让此计算机上的每个应用程序都能将其通知发送到您的手机。使用下方的允许列表来限制哪些应用程序可以发送通知。",
      "s.computerNotifications.apps": "允许列表（应用程序名称，每行一个）",
      "s.computerNotifications.titleOnly": "仅标题（无消息正文）"
    }
  },
  "ja": {
    "strings": {
      "s.computerNotifications.title": "コンピュータシステム通知",
      "s.computerNotifications.hint": "お使いのLinuxデスクトップ通知を選択したアプリケーションからミラーリングします。通知はPhoneBoxリンクを通じてペアリングされた電話にのみ送信され、セッション中に表示され、電話に保存されることはありません。下のスイッチを入れ、許可リストに希望のアプリケーションを追加してください（1行に1つのアプリケーション名、完全一致、大文字小文字を区別しない）。",
      "s.computerNotifications.enable": "このコンピュータの通知をミラーリング",
      "s.computerNotifications.allApps": "すべてのアプリケーション",
      "s.computerNotifications.allAppsWarning": "すべてのアプリケーションを許可すると、このコンピュータのすべてのアプリケーションが電話に通知を送信できるようになります。許可リストを使用して、どのアプリケーションが通知を送信できるかを制限してください。",
      "s.computerNotifications.apps": "許可リスト（アプリケーション名、1行に1つ）",
      "s.computerNotifications.titleOnly": "タイトルのみ（メッセージ本文なし）"
    }
  },
  "ko": {
    "strings": {
      "s.computerNotifications.title": "컴퓨터 시스템 알림",
      "s.computerNotifications.hint": "선택한 애플리케이션의 Linux 데스크톱 알림을 미러링합니다. 알림은 PhoneBox 링크를 통해 페어링된 전화로만 전송되며 세션 동안 표시되며 전화에 저장되지 않습니다. 아래 스위치를 켜고 허용 목록에 원하는 애플리케이션을 추가하세요(한 줄에 한 애플리케이션 이름, 정확한 일치, 대소문자 구문 없음).",
      "s.computerNotifications.enable": "이 컴퓨터의 알림 미러링",
      "s.computerNotifications.allApps": "모든 애플리케이션",
      "s.computerNotifications.allAppsWarning": "모든 애플리케이션을 허용하면 이 컴퓨터의 모든 애플리케이션이 전화로 알림을 보낼 수 있습니다. 허용 목록을 사용하여 어떤 애플리케이션이 알림을 보낼 수 있는지 제한하세요.",
      "s.computerNotifications.apps": "허용 목록(애플리케이션 이름, 한 줄에 하나)",
      "s.computerNotifications.titleOnly": "제목만(메시지 본문 없이)"
    }
  },
  "id": {
    "strings": {
      "s.computerNotifications.title": "Notifikasi sistem komputer",
      "s.computerNotifications.hint": "Cerminkan notifikasi desktop Linux dari aplikasi yang Anda pilih. Notifikasi hanya dikirim ke ponsel yang dipasangkan Anda melalui tautan PhoneBox, ditampilkan untuk sesi dan tidak pernah disimpan di ponsel. Aktifkan tombol di bawah, lalu tambahkan aplikasi yang diinginkan ke daftar izinkan (satu nama aplikasi per baris, cocok tepat, tidak peka huruf besar/kecil).",
      "s.computerNotifications.enable": "Cerminkan notifikasi dari komputer ini",
      "s.computerNotifications.allApps": "Semua aplikasi",
      "s.computerNotifications.allAppsWarning": "Mengizinkan semua aplikasi memungkinkan setiap aplikasi di komputer ini mengirim notifikasinya ke ponsel Anda. Gunakan daftar izinkan di bawah untuk membatasi aplikasi mana yang dapat mengirim notifikasi.",
      "s.computerNotifications.apps": "Daftar izinkan (nama aplikasi, satu per baris)",
      "s.computerNotifications.titleOnly": "Judul saja (tanpa badan pesan)"
    }
  },
  "th": {
    "strings": {
      "s.computerNotifications.title": "การแจ้งเตือนระบบคอมพิวเตอร์",
      "s.computerNotifications.hint": "สะท้อนการแจ้งเตือนจากเดสก์ท็อป Linux ของแอปพลิเคชันที่คุณเลือก. การแจ้งเตือนจะถูกส่งไปยังโทรศัพท์ที่คู่กันของคุณผ่านลิงก์ PhoneBox เท่านั้น แสดงในเซสชันและไม่เคยบันทึกไว้ในโทรศัพท์. เปิดสวิตช์ด้านล่าง จากนั้นเพิ่มแอปพลิเคชันที่ต้องการในรายการอนุญาต (หนึ่งชื่อแอปพลิเคชันต่อบรรทัด, การจับคู่ที่แน่นอน, ไม่สนใจตัวพิมพ์ใหญ่/เล็ก).",
      "s.computerNotifications.enable": "สะท้อนการแจ้งเตือนจากคอมพิวเตอร์นี้",
      "s.computerNotifications.allApps": "แอปพลิเคชันทั้งหมด",
      "s.computerNotifications.allAppsWarning": "การอนุญาตให้แอปพลิเคชันทั้งหมดทำให้แอปพลิเคชันทุกตัวบนคอมพิวเตอร์นี้สามารถส่งการแจ้งเตือนไปยังโทรศัพท์ของคุณได้ ใช้รายการอนุญาตด้านล่างเพื่อจำกัดแอปพลิเคชันที่สามารถส่งการแจ้งเตือนได้",
      "s.computerNotifications.apps": "รายการอนุญาต (ชื่อแอปพลิเคชัน, หนึ่งต่อบรรทัด)",
      "s.computerNotifications.titleOnly": "ชื่อเรื่องเท่านั้น (ไม่มีเนื้อหาของข้อความ)"
    }
  },
  "uk": {
    "strings": {
      "s.computerNotifications.title": "Системні повідомлення комп'ютера",
      "s.computerNotifications.hint": "Віддзеркалюйте сповіщення робочого столу Linux з вибраних вами додатків. Сповіщення надсилаються лише на підключений телефон через зв'язок PhoneBox, відображаються для сеансу і ніколи не зберігаються на телефоні. Увімкніть перемикач нижче, а потім додайте бажані додатки до білого списку (одна назва додатка на рядок, точний збіг, без урахування регістру).",
      "s.computerNotifications.enable": "Віддзеркалювати повідомлення з цього комп'ютера",
      "s.computerNotifications.allApps": "Усі програми",
      "s.computerNotifications.allAppsWarning": "Дозвіл на всі програми дозволяє будь-якій програмі на цьому комп'ютері надсилати свої повідомлення на ваш телефон. Використовуйте білий список нижче, щоб обмежити, які програми можуть надсилати повідомлення.",
      "s.computerNotifications.apps": "Білий список (назви додатків, один на рядок)",
      "s.computerNotifications.titleOnly": "Тільки заголовок (без тексту повідомлення)"
    }
  },
  "hi": {
    "strings": {
      "s.computerNotifications.title": "कंप्यूटर सिस्टम सूचनाएं",
      "s.computerNotifications.hint": "उन अनुप्रयोगों से लिनक्स डेस्कटॉप सूचनाओं को दर्पण करें जो आप चुनते हैं। सूचनाएं केवल आपके जोड़े गए फोन पर PhoneBox लिंक के माध्यम से भेजी जाती हैं, सत्र के लिए प्रदर्शित होती हैं और कदापि फोन पर संग्रहीत नहीं होती हैं। नीचे स्विच चालू करें, फिर अनुमति सूची में वांछित अनुप्रयोग जोड़ें (प्रत्येक पंक्ति में एक अनुप्रयोग नाम, सटीक मिलान, केस संवेदी नहीं)।",
      "s.computerNotifications.enable": "इस कंप्यूटर से सूचनाएं दर्पण करें",
      "s.computerNotifications.allApps": "सभी अनुप्रयोग",
      "s.computerNotifications.allAppsWarning": "सभी अनुप्रयोगों की अनुमति देने से इस कंप्यूटर पर हर अनुप्रयोग अपने सूचनाएं आपके फोन पर भेज सकता है। अनुमति सूची का उपयोग करें जो अनुप्रयोग सूचनाएं भेज सकते हैं।",
      "s.computerNotifications.apps": "अनुमति सूची (अनुप्रयोग नाम, प्रत्येक पंक्ति पर एक)",
      "s.computerNotifications.titleOnly": "केवल शीर्षक (संदेश शरीर के बिना)"
    }
  },
  "cs": {
    "strings": {
      "s.computerNotifications.title": "Oznámení systému počítače",
      "s.computerNotifications.hint": "Zrcadlete oznámení z prostředí Linux vybraných aplikací. Oznámení se odesílají pouze do vašeho spárovaného telefonu prostřednictvím spojení PhoneBox, zobrazí se pro relaci a nikdy se neukládají v telefonu. Zapněte přepínač níže a poté přidejte požadované aplikace do seznamu povolených (jeden název aplikace na řádek, přesná shoda, bez rozlišení velikosti písmen).",
      "s.computerNotifications.enable": "Zrcadlit oznámení z tohoto počítače",
      "s.computerNotifications.allApps": "Všechny aplikace",
      "s.computerNotifications.allAppsWarning": "Povolení všech aplikací umožňuje každé aplikaci na tomto počítači odesílat své oznámení do vašeho telefonu. Použijte níže uvedený seznam povolených aplikací k omezení, které aplikace mohou odesílat oznámení.",
      "s.computerNotifications.apps": "Seznam povolených (názvy aplikací, jeden na řádek)",
      "s.computerNotifications.titleOnly": "Pouze název (bez textu zprávy)"
    }
  },
  "ar": {
    "strings": {
      "s.computerNotifications.title": "إشعارات نظام الكمبيوتر",
      "s.computerNotifications.hint": "انعكس إشعارات سطح مكتب Linux من التطبيقات التي تختارها. يتم إرسال الإشعارات إلى هاتفك المقترن فقط عبر رابط PhoneBox، وتظهر للجلسة ولم يتم تخزينها أبدًا على الهاتف. قم بتشغيل المفتاح أدناه، ثم أضف التطبيقات التي تريدها إلى قائمة السماح (اسم تطبيق واحد في كل سطر، مطابقة دقيقة، غير حساس لحالة الأحرف).",
      "s.computerNotifications.enable": "انعكس الإشعارات من هذا الكمبيوتر",
      "s.computerNotifications.allApps": "جميع التطبيقات",
      "s.computerNotifications.allAppsWarning": "سماح جميع التطبيقات يمكّن كل تطبيق على هذا الكمبيوتر من إرسال إشعاراته إلى هاتفك. استخدم قائمة السماح أدناه لتقييد التطبيقات التي يمكن لها إرسال إشعارات.",
      "s.computerNotifications.apps": "قائمة السماح (أسماء التطبيقات، واحد لكل سطر)",
      "s.computerNotifications.titleOnly": "العنوان فقط (بدون جسم الرسالة)"
    }
  },
  "zh-Hant": {
    "strings": {
      "s.computerNotifications.title": "電腦系統通知",
      "s.computerNotifications.hint": "鏡像您選擇的應用程式的 Linux 桌面通知。通知僅通過 PhoneBox 連結發送到您配對的手機，在會話中顯示，且永不在手機上儲存。打開下方的開關，然後將所需應用程式新增到允許清單中（每行一個應用程式名稱，精確匹配，不區分大小寫）。",
      "s.computerNotifications.enable": "鏡像此電腦的通知",
      "s.computerNotifications.allApps": "所有應用程式",
      "s.computerNotifications.allAppsWarning": "允許所有應用程式會讓此電腦上的每個應用程式都能將其通知發送到您的手機。使用下方的允許清單來限制哪些應用程式可以發送通知。",
      "s.computerNotifications.apps": "允許清單（應用程式名稱，每行一個）",
      "s.computerNotifications.titleOnly": "僅標題（無訊息內文）"
    }
  }
});
