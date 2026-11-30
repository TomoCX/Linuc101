/* =======================================================================
   Linuc レベル1 101 問題データ
   -----------------------------------------------------------------------
   1問 = 1オブジェクト。ここに追記すればそのまま出題対象になります。
     id      : 通し番号（重複しない数値）
     cat     : カテゴリID（exam.js の categories のキー）
     q       : 問題文
     choices : 選択肢の配列
     answer  : 正解の選択肢インデックス配列（0始まり）
               要素が1つ → 単一選択（クリックで即判定）
               要素が2つ以上 → 複数選択（チェックして「解答する」）
     exp     : 解説。オプションの後ろには（英単語＝意味）の形で覚え方を添える
   ======================================================================= */

addQuestions([

  /* ============ 1.01 インストールと仮想マシン・コンテナ ============ */
  {
    id: 1, cat: "1.01",
    q: "GRUB2の設定ファイル /boot/grub/grub.cfg を生成するコマンドはどれか。",
    choices: ["grub-editenv", "grub-mkconfig", "grub-probe", "grub-mkpasswd-pbkdf2"],
    answer: [1],
    exp: "GRUB2 では grub.cfg を直接書き換えず、/etc/default/grub と /etc/grub.d/ のスクリプトを元に grub-mkconfig -o /boot/grub/grub.cfg で作り直す（Debian 系では update-grub でもよい）。grub-editenv は GRUB の環境変数ファイル（前回選んだ項目など）を編集、grub-probe はデバイスやファイルシステムの情報を調べる、grub-mkpasswd-pbkdf2 は GRUB 用のパスワードのハッシュを作る。"
  },
  {
    id: 2, cat: "1.01",
    q: "systemd環境で、現在のデフォルトターゲットを表示するコマンドはどれか。",
    choices: ["systemctl show-default", "systemctl is-default", "systemctl get-default", "systemctl set-default"],
    answer: [2],
    exp: "systemctl get-default（get＝取得）で、起動したときに使うターゲット（例：graphical.target）を表示する。変えるときは systemctl set-default multi-user.target のようにターゲットを付けて実行する（中身は /etc/systemd/system/default.target のリンクの付け替え）。show-default や is-default というサブコマンドは無い。"
  },
  {
    id: 3, cat: "1.01",
    q: "systemdのターゲットとSysVinitのランレベルの対応として正しいものはどれか。",
    choices: [
      "multi-user.target はランレベル1に相当する",
      "graphical.target はランレベル5に相当する",
      "reboot.target はランレベル0に相当する",
      "emergency.target はランレベル3に相当する"
    ],
    answer: [1],
    exp: "対応は poweroff.target ≒ 0、rescue.target ≒ 1（シングルユーザーモード）、multi-user.target ≒ 3（CUI の通常運用）、graphical.target ≒ 5（GUI）、reboot.target ≒ 6。emergency.target は rescue よりさらに最小限の状態（ルートを読み取り専用でマウントするだけ）で、ランレベルの3ではない。"
  },
  {
    id: 4, cat: "1.01",
    q: "カーネルのリングバッファに記録された起動時メッセージを表示するコマンドはどれか。",
    choices: ["dmesg", "last", "uptime", "lsblk"],
    answer: [0],
    exp: "dmesg（diagnostic message）はカーネルのリングバッファにたまった起動時のメッセージ（デバイスの認識やドライバのエラー）を表示する（-T で日時の形にする）。systemd なら journalctl -k でも見られる。last はログインの履歴、uptime は起動してからの時間と負荷、lsblk はディスクの一覧。"
  },
  {
    id: 5, cat: "1.01",
    q: "実行ファイル /usr/bin/less が依存する共有ライブラリを一覧表示するコマンドはどれか。",
    choices: ["strace /usr/bin/less", "ldd /usr/bin/less", "which /usr/bin/less", "nm /usr/bin/less"],
    answer: [1],
    exp: "ldd（list dynamic dependencies）はプログラムが必要とする共有ライブラリと、実際に使われるファイルの場所を表示する（not found ならライブラリが足りない）。strace はプログラムが呼ぶシステムコールを追いかける、which はコマンドの場所を探す、nm はプログラムの中の関数名などの記号を表示する。"
  },
  {
    id: 6, cat: "1.01",
    q: "ldconfig が作成・更新する共有ライブラリのキャッシュファイルはどれか。",
    choices: ["/etc/ld.so.preload", "/etc/ld.so.cache", "/usr/lib/ld.so.cache", "/etc/ld.so.conf.d/"],
    answer: [1],
    exp: "ldconfig は /etc/ld.so.conf（とそこから読む /etc/ld.so.conf.d/ 以下のファイル）に書かれたディレクトリを調べ、キャッシュ /etc/ld.so.cache を作り直す（-p で中身を表示）。/etc/ld.so.conf.d/ は設定を置くディレクトリでキャッシュではない。/etc/ld.so.preload はすべてのプログラムに先に読み込ませるライブラリの指定、/usr/lib/ld.so.cache は無い。"
  },
  {
    id: 7, cat: "1.01",
    q: "一時的に共有ライブラリの検索パスを追加したい。使用する環境変数はどれか。",
    choices: ["LD_LIBRARY", "LIBPATH", "LD_LIBRARY_PATH", "MANPATH"],
    answer: [2],
    exp: "LD_LIBRARY_PATH（library path＝ライブラリを探す道）にディレクトリをコロン区切りで書くと、そのときだけ共有ライブラリの検索先に加わる。ずっと使うなら /etc/ld.so.conf.d/ にファイルを置いて ldconfig を実行する。MANPATH はマニュアルを探す場所、LD_LIBRARY や LIBPATH は Linux の動的リンカが見る変数ではない。"
  },
  {
    id: 8, cat: "1.01",
    q: "sshd サービスをシステム起動時に自動起動するよう設定するコマンドはどれか。",
    choices: ["systemctl reload sshd", "systemctl enable sshd", "systemctl unmask sshd", "systemctl is-enabled sshd"],
    answer: [1],
    exp: "enable（有効にする）は起動時に自動で起動する設定で、その場では起動しない（すぐ起動もするなら enable --now）。reload は動いているサービスに設定を読み直させるだけ、unmask は mask（起動の禁止）を取り消すだけで自動起動にはならない、is-enabled は自動起動が有効かどうかを表示するだけ。"
  },
  {
    id: 9, cat: "1.01",
    q: "10分後にシステムを再起動するコマンドはどれか。",
    choices: ["shutdown -r +10", "shutdown -r 10:00", "shutdown -c +10", "shutdown -k +10"],
    answer: [0],
    exp: "時刻は「+分」（+10 で10分後）か「hh:mm」で指定する。shutdown -r 10:00 は10時ちょうどに再起動する指定で、10分後ではない。-r（reboot）が再起動、-h（halt）が停止、-c（cancel）は予約の取り消し、-k はメッセージを送るだけで実際には止めない。"
  },
  {
    id: 10, cat: "1.01",
    q: "コンテナ型仮想化（Docker など）の説明として正しいものはどれか。",
    choices: [
      "ゲストOSをまるごとエミュレートするので、どの OS でも動かせる",
      "ホストOSのカーネルを共有するため軽量かつ高速に起動できる",
      "コンテナを動かすにはハイパーバイザ型の仮想化ソフトが必要である",
      "コンテナはホストと別のファイルシステムを持つことができない"
    ],
    answer: [1],
    exp: "コンテナはホストのカーネルを共有し、名前空間（namespace）と cgroups でプロセスやリソースを分けるだけなので、OS を起動する必要がなく軽くて速い。そのかわりホストと違うカーネルの OS（Linux 上の Windows など）は動かせない。ハイパーバイザは要らず、コンテナごとに独自のファイルシステム（イメージ）を持つ。"
  },
  {
    id: 11, cat: "1.01",
    q: "Linuxカーネルに組み込まれている仮想化機構（ハイパーバイザ）はどれか。",
    choices: ["KVM", "VirtualBox", "Docker", "Xen"],
    answer: [0],
    exp: "KVM（Kernel-based Virtual Machine）は Linux カーネルのモジュールとして入っている仮想化の仕組みで、CPU の仮想化支援機能（Intel VT-x / AMD-V）を使う。VirtualBox は OS の上にアプリとして入れるホストOS型、Docker はコンテナエンジン、Xen はカーネルの外で動く別のハイパーバイザ。"
  },
  {
    id: 12, cat: "1.01",
    q: "SysVinitでデフォルトランレベルを定義している設定ファイルはどれか。",
    choices: ["/etc/rc.d/rc.sysinit", "/etc/inittab", "/etc/systemd/system/default.target", "/etc/sysconfig/init"],
    answer: [1],
    exp: "SysVinit では /etc/inittab（init table）の id:3:initdefault: のような行で起動時のランレベルを決める。/etc/systemd/system/default.target は systemd で起動時のターゲットを決めるもので SysVinit では使わない。rc.sysinit は起動の最初に動く初期化スクリプト、/etc/sysconfig/init は起動時の表示などの細かい設定。"
  },
  {
    id: 13, cat: "1.01",
    q: "systemd環境で、今回の起動以降のログのみをjournaldから表示するコマンドはどれか。",
    choices: ["journalctl -n", "journalctl -b", "journalctl -e", "journalctl -p"],
    answer: [1],
    exp: "-b（boot）は今回の起動以降のログだけを表示する（-b -1 なら前回の起動）。-n（number）は最後の数行だけ、-e（end）は最後のほうへ飛んで表示、-p（priority）は err など重要度で絞り込む。ほかに -f（follow）で追いかけて表示、-u（unit）でサービスを指定、-k でカーネルのメッセージ、-r で新しい順。"
  },
  {
    id: 14, cat: "1.01",
    q: "現在のシステムを直ちにグラフィカルモードのターゲットへ切り替えるコマンドはどれか。",
    choices: [
      "systemctl get-default graphical.target",
      "systemctl isolate graphical.target",
      "systemctl mask graphical.target",
      "systemctl status graphical.target"
    ],
    answer: [1],
    exp: "isolate（そこだけにする）は指定したターゲットに要らないユニットを止め、すぐにそのターゲットへ切り替える（昔の telinit 5 にあたる）。get-default は起動時のターゲットを表示するだけで引数は取らない、mask はそのユニットを起動できなくする、status は状態の表示。次回から GUI で起動させるなら set-default graphical.target。"
  },
  {
    id: 15, cat: "1.01",
    q: "クラウドのサービスモデルのうち、OSより下（サーバ、ストレージ、ネットワーク）が提供され、利用者がOSやミドルウェアを管理するものはどれか。",
    choices: ["FaaS", "SaaS", "IaaS", "PaaS"],
    answer: [2],
    exp: "IaaS（Infrastructure as a Service）はサーバ・ストレージ・ネットワークという基盤を提供し、OS から上は利用者が管理する。PaaS（Platform）はアプリを動かす実行環境（OS やミドルウェア）まで、SaaS（Software）はアプリそのものを提供する。FaaS（Function）は関数（短いプログラム）を置くだけで動かせるサービス。"
  },

  /* ============ 1.02 ファイル・ディレクトリの操作と管理 ============ */
  {
    id: 16, cat: "1.02",
    q: "FHSにおいて、システム起動やシングルユーザーモードでの復旧に必要な基本コマンドが置かれるディレクトリはどれか。",
    choices: ["/usr/share", "/bin", "/lib", "/boot"],
    answer: [1],
    exp: "/bin（binary）は ls や cp など一般ユーザーも使う基本のコマンドで、/usr がマウントされていない復旧時にも使える必要がある（管理者用は /sbin）。/lib はそれらのコマンドが使う基本の共有ライブラリとカーネルモジュール、/boot はカーネルやブートローダーのファイル、/usr/share はマニュアルなど機種に依存しない共有データ。"
  },
  {
    id: 17, cat: "1.02",
    q: "ログファイルやメールスプールなど、稼働中に内容が変化するデータを格納するディレクトリはどれか。",
    choices: ["/opt", "/var", "/boot", "/lib"],
    answer: [1],
    exp: "/var（variable＝変わるもの）は動いている間に書き換わるデータの置き場所で、/var/log（ログ）、/var/spool（メールや印刷の待ち行列）、/var/cache、/var/lib などがある。/opt は追加のアプリケーション、/boot は起動に使うカーネルなど、/lib は基本の共有ライブラリ。"
  },
  {
    id: 18, cat: "1.02",
    q: "ディレクトリ data を gzip 圧縮したアーカイブ data.tar.gz として作成するコマンドはどれか。",
    choices: [
      "tar cjvf data.tar.gz data",
      "tar czvf data.tar.gz data",
      "tar cJvf data.tar.gz data",
      "tar czvf data data.tar.gz"
    ],
    answer: [1],
    exp: "c（create＝作成）、z（gzip）、v（verbose＝経過を表示）、f（file＝アーカイブのファイル名。直後に書く）。f のすぐ後ろが作るアーカイブの名前、その後ろがまとめる対象なので順番を逆にしてはいけない。j は bzip2（.tar.bz2）、大文字の J は xz（.tar.xz）。"
  },
  {
    id: 19, cat: "1.02",
    q: "アーカイブ backup.tar.xz を展開するコマンドとして適切なものはどれか。",
    choices: ["tar tJf backup.tar.xz", "tar xZf backup.tar.xz", "tar xJf backup.tar.xz", "tar cxf backup.tar.xz"],
    answer: [2],
    exp: "x（extract＝取り出す）で展開、J（大文字）で xz、f でファイル名を指定する。t は中身の一覧を出すだけで展開しない。大文字の Z は古い compress 形式（.Z）。c（作成）と x（展開）は同時に使えない。最近の GNU tar は圧縮の種類を自動で判別するので tar xf backup.tar.xz でも展開できる。"
  },
  {
    id: 20, cat: "1.02",
    q: "umask が 022 に設定されているとき、新規に作成される通常ファイルのパーミッションはどれか。",
    choices: ["622", "644", "744", "664"],
    answer: [1],
    exp: "umask（mask＝覆い隠す）は基準値から取り除く権限。ファイルの基準値は 666 なので、022（グループとその他の w）を取り除いて 644（rw-r--r--）。ディレクトリは 777 から取り除いて 755。ファイルに実行権が自動で付くことはない（744 にはならない）。664 になるのは umask 002 のとき。"
  },
  {
    id: 21, cat: "1.02",
    q: "ファイル prog に対して SUID を設定するコマンドはどれか。",
    choices: ["chmod u+t prog", "chmod g+s prog", "chmod 4755 prog", "chmod o+s prog"],
    answer: [2],
    exp: "特殊なビットは4桁目で表し、4＝SUID（Set User ID）、2＝SGID（Set Group ID）、1＝スティッキービット。4755 は SUID＋rwxr-xr-x（記号なら chmod u+s prog）。g+s は SGID、t（u+t や +t）はスティッキービット。o+s はその他に s を付けようとしても意味が無い。SUID が付いた実行ファイルは、実行するとファイルの所有者の権限で動く。"
  },
  {
    id: 22, cat: "1.02",
    q: "/tmp のようにディレクトリへ設定すると、ファイルの所有者と root 以外はそのファイルを削除できなくなる仕組みはどれか。",
    choices: ["noexec マウントオプション", "ACL（アクセス制御リスト）", "スティッキービット", "chattr +i（変更不可の属性）"],
    answer: [2],
    exp: "スティッキービット（chmod 1777 や chmod +t）をディレクトリに付けると、書き込み権があっても、ファイルの所有者（とディレクトリの所有者・root）以外はそのファイルを消したり名前を変えたりできない。ls -ld では末尾が t（drwxrwxrwt）。noexec はそのファイルシステムでの実行を禁止する、ACL はユーザーごとに細かく権限を足す、chattr +i は所有者や root でさえ変更・削除できなくする属性。"
  },
  {
    id: 23, cat: "1.02",
    q: "ディレクトリに SGID を設定した場合の効果として正しいものはどれか。",
    choices: [
      "そのディレクトリ内に作成されたファイルの所有グループがディレクトリのグループになる",
      "そのディレクトリ内で実行したプログラムが、そのグループの権限で動く",
      "そのディレクトリに書き込めるのが、所有グループのメンバーだけになる",
      "新しく作ったファイルの所有者が、ディレクトリの所有者になる"
    ],
    answer: [0],
    exp: "ディレクトリの SGID（chmod g+s や 2775）は、中に作られたファイルやディレクトリの所有グループを、作った人のグループではなく親ディレクトリのグループにする。グループで共有するディレクトリに使う。グループの権限で動くのは実行ファイルに SGID を付けたとき。書き込みの可否はふつうのパーミッションで決まり、所有者が変わることはない。"
  },
  {
    id: 24, cat: "1.02",
    q: "ハードリンクに関する説明として正しいものを2つ選べ。",
    choices: ["元ファイルと同じiノード番号を持つ", "ls -l の先頭の文字が l になる", "一般ユーザーはディレクトリに対して作成できない", "ln -s で作成する"],
    answer: [0, 2],
    exp: "ハードリンクは同じ iノードに付けた別の名前なので、iノード番号が同じで、同じファイルシステムの中にしか作れず、ディレクトリには作れない。ls -l では通常ファイルと同じ - と表示され（区別は ls -i で）、リンク数が増える。ln -s で作り、先頭が l になるのはシンボリックリンク。"
  },
  {
    id: 25, cat: "1.02",
    q: "/etc/hosts へのシンボリックリンク myhosts をカレントディレクトリに作成するコマンドはどれか。",
    choices: [
      "ln -l /etc/hosts myhosts",
      "ln -s /etc/hosts myhosts",
      "ln -s myhosts -> /etc/hosts",
      "mklink /etc/hosts myhosts"
    ],
    answer: [1],
    exp: "ln -s（symbolic）リンク元（指す先） リンク名 の順に書く（cp や mv と同じく「元 → 先」の順）。ln に -l は無い。-> は ls -l の表示に出てくる記号で、コマンドに書くものではない。mklink は Windows のコマンド。-s を付けなければハードリンクになる。"
  },
  {
    id: 26, cat: "1.02",
    q: "/home 以下から、サイズが100MBを超えるファイルを検索するコマンドはどれか。",
    choices: ["find /home -size +100M", "find /home -size >100M", "find /home -size +100m", "find /home -min-size 100M"],
    answer: [0],
    exp: "-size（サイズ）は + が「より大きい」、- が「より小さい」、符号なしが「ちょうど」。単位は c（バイト）、k（キロ）、M（メガ）、G（ギガ）で、M と G は大文字（小文字の m は使えない）。何も付けないと512バイトのブロック単位。> はシェルのリダイレクトになってしまう。-min-size という指定は無い。"
  },
  {
    id: 27, cat: "1.02",
    q: "/var/log 以下で30日より前に更新されたファイルを削除する find コマンドはどれか。",
    choices: [
      "find /var/log -mtime +30 -delete",
      "find /var/log -mtime 30 -delete",
      "find /var/log -mmin +30 -delete",
      "find /var/log -newer 30 -delete"
    ],
    answer: [0],
    exp: "-mtime（modify time＝更新日時）は日単位で、+30 が「30日より前」、30 が「ちょうど30日前」、-30 が「30日以内」。-mmin は分単位なので +30 は「30分より前」になる。-newer はファイル名を指定して「そのファイルより新しい」を探すもので、数字は取らない。-delete の代わりに -exec rm {} \\; でもよい。"
  },
  {
    id: 28, cat: "1.02",
    q: "ファイルの所有者を user1、所有グループを staff に同時に変更するコマンドはどれか。",
    choices: ["chown staff:user1 file", "chown user1:staff file", "chown -g staff user1 file", "chgrp staff:user1 file"],
    answer: [1],
    exp: "chown（change owner）所有者:グループ ファイル の順で、所有者とグループを一度に変えられる（逆に書くと staff というユーザーにしようとする）。グループだけなら chown :staff file か chgrp staff file。chown に -g は無く、chgrp はグループ名だけを取る。-R でディレクトリの中までまとめて変える。"
  },
  {
    id: 29, cat: "1.02",
    q: "タイムスタンプや所有者などの属性を保持したままファイルをコピーするオプションはどれか。",
    choices: ["cp -i", "cp -p", "cp -s", "cp -u"],
    answer: [1],
    exp: "-p（preserve＝保つ）はパーミッション・所有者・タイムスタンプを元のまま保ってコピーする。-a（archive）はこれに再帰的なコピーなどを足したもの。-i（interactive）は上書きの前に確認する、-s（symbolic-link）はコピーの代わりにシンボリックリンクを作る、-u（update）はコピー先より新しいときだけコピーする。"
  },
  {
    id: 30, cat: "1.02",
    q: "存在しない中間ディレクトリも含めて /tmp/a/b/c を一度に作成するコマンドはどれか。",
    choices: ["mkdir -R /tmp/a/b/c", "mkdir -p /tmp/a/b/c", "mkdir -v /tmp/a/b/c", "mkdir -a /tmp/a/b/c"],
    answer: [1],
    exp: "-p（parents＝親も）は途中の親ディレクトリも一緒に作り、すでにあってもエラーにしない。mkdir に -R や -a は無い。-v（verbose）は作ったディレクトリを表示するだけで、親が無ければ失敗する。権限を決めて作るなら -m（mode）。"
  },
  {
    id: 31, cat: "1.02",
    q: "既存ファイル report.txt のタイムスタンプのみを現在時刻に更新するコマンドはどれか。",
    choices: ["touch report.txt", "ls -lt report.txt", "date > report.txt", "file report.txt"],
    answer: [0],
    exp: "touch は、あるファイルなら中身はそのままでタイムスタンプを今の時刻にし、無ければ空のファイルを作る（-t で日時を指定、-r で別のファイルと同じ日時、-c で新しく作らない）。ls -lt は更新時刻の順に表示するだけ、file は種類を調べるだけ。date > report.txt は中身を日付で上書きしてしまう。"
  },
  {
    id: 32, cat: "1.02",
    q: "ファイルの種類（テキスト、実行形式、圧縮形式など）を調べるコマンドはどれか。",
    choices: ["wc", "file", "od", "du"],
    answer: [1],
    exp: "file はファイルの先頭の決まった値（マジックナンバー）などから、テキスト・実行形式（ELF）・gzip 圧縮などの種類を判定する。wc は行数・単語数・バイト数を数える、od は中身を8進数や16進数で表示する、du は使っている容量を表示する。"
  },
  {
    id: 33, cat: "1.02",
    q: "カレントディレクトリ以下の .conf ファイルだけをまとめて /backup にコピーしたい。空白を含むファイル名でも安全に動作する組み合わせはどれか。",
    choices: [
      "find . -name '*.conf' -print0 | xargs cp -t /backup",
      "find . -name '*.conf' -print0 | xargs -0 cp -t /backup",
      "find . -name *.conf | xargs -0 cp -t /backup",
      "cp $(find . -name '*.conf') /backup"
    ],
    answer: [1],
    exp: "find の -print0（区切りを NUL 文字にして出力）と xargs の -0（NUL 区切りで受け取る）は必ず組にして使う。片方だけでは区切りが合わない。'*.conf' を引用符で囲まないと、find に渡る前にシェルがカレントディレクトリのファイル名に展開してしまう。$( ) で受け取ると空白でファイル名が分かれてしまう。cp -t（target）は先にコピー先を書く指定。"
  },

  /* ============ 1.03 GNUとUnixのコマンド ============ */
  {
    id: 34, cat: "1.03",
    q: "シェル変数を環境変数に昇格させ、子プロセスへ引き継ぐコマンドはどれか。",
    choices: ["unset", "export", "source", "alias"],
    answer: [1],
    exp: "export（輸出する）を付けるとシェル変数が環境変数になり、そのシェルから起動したコマンド（子プロセス）にも引き継がれる（export VAR=値 と一度に書いてもよい）。unset は変数を削除、source はスクリプトを今のシェルで読み込む、alias はコマンドの別名を作る。"
  },
  {
    id: 35, cat: "1.03",
    q: "現在設定されている環境変数のみを一覧表示するコマンドとして適切なものを2つ選べ。",
    choices: ["env", "declare", "printenv", "export -n"],
    answer: [0, 2],
    exp: "env（environment）と printenv（print environment）は環境変数だけを表示する（printenv HOME のように1つだけも出せる）。declare（引数なし）や set はシェル変数や関数まで含めて全部を表示する。export -n 変数名 は環境変数から外してシェル変数に戻すもの。"
  },
  {
    id: 36, cat: "1.03",
    q: "シェルスクリプト setup.sh を、現在のシェルの環境に反映させる形で実行する方法はどれか。",
    choices: ["sh setup.sh", "export setup.sh", "source setup.sh", "nohup setup.sh"],
    answer: [2],
    exp: "source（または .）はサブシェルを起動せず、今のシェルでスクリプトを読み込んで実行するので、スクリプトで設定した変数やエイリアスがそのまま残る。sh setup.sh や ./setup.sh は別のシェル（子プロセス）で動くので、終わると設定は消える。export は変数を環境変数にするコマンド、nohup はログアウトしても実行を続けさせるコマンド。"
  },
  {
    id: 37, cat: "1.03",
    q: "コマンドの標準エラー出力のみを error.log に書き出すリダイレクトはどれか。",
    choices: ["cmd &> error.log", "cmd 2> error.log", "cmd 2< error.log", "cmd | error.log"],
    answer: [1],
    exp: "番号は 0＝標準入力、1＝標準出力、2＝標準エラー出力。2> で標準エラー出力だけをファイルに書き出す（追記なら 2>>）。&> は標準出力と標準エラーの両方をまとめて書き出す。2< は入力の向きなので書き出しにならない。| はコマンドにつなぐもので、ファイル名は書けない。"
  },
  {
    id: 38, cat: "1.03",
    q: "標準出力と標準エラー出力の両方を all.log にまとめて出力する書き方はどれか。",
    choices: ["cmd > all.log 2>&1", "cmd 2>&1 all.log", "cmd > all.log &2", "cmd | all.log 2>&1"],
    answer: [0],
    exp: "先に > all.log で標準出力をファイルに向け、そのあと 2>&1（2番を1番と同じ先へ）で標準エラーも同じファイルに向ける。2>&1 のあとにファイル名を書くと、ファイル名はコマンドの引数になってしまう。&2 だけでは標準エラーを指す書き方にならず、| の後ろにはコマンドを書く。bash なら cmd &> all.log でもよい。"
  },
  {
    id: 39, cat: "1.03",
    q: "コマンドの出力を画面に表示しつつ、同時にファイルにも保存するコマンドはどれか。",
    choices: ["tee", "paste", "echo", "less"],
    answer: [0],
    exp: "cmd | tee out.txt（tee＝T字の管）は受け取った出力を画面とファイルの両方に流す（-a で追記）。paste はファイルを横に並べる、echo は引数の文字列を表示する、less は画面に1ページずつ表示するだけでファイルには保存しない。"
  },
  {
    id: 40, cat: "1.03",
    q: "/etc/passwd からユーザー名（1番目のフィールド）だけを取り出すコマンドはどれか。",
    choices: ["cut -d: -f1 /etc/passwd", "cut -d: -f0 /etc/passwd", "cut -t: -f1 /etc/passwd", "cut -d, -f1 /etc/passwd"],
    answer: [0],
    exp: "-d（delimiter＝区切り文字）で : を指定し、-f（field）で何番目の欄を取り出すかを指定する。欄の番号は1から数えるので -f0 はエラー。区切り文字を -t で指定するのは sort。/etc/passwd は : 区切りなので , では区切れず行全体が出る。-c は何文字目かで切り出す指定。"
  },
  {
    id: 41, cat: "1.03",
    q: "uniq コマンドの説明として正しいものはどれか。",
    choices: ["重複した行だけを表示するには -c を使う", "連続して並んでいる重複行のみをまとめる", "大文字と小文字は区別せずに比べる", "2つのファイルの共通の行を表示する"],
    answer: [1],
    exp: "uniq（unique）は隣り合った同じ行だけをまとめるので、ふつうは sort file | uniq のように先に並べ替える。-c（count）は回数を付けて表示、-d（duplicated）は重複した行だけ、-u（unique）は重複しない行だけ、-i で大文字・小文字を区別しない（既定では区別する）。2つのファイルの共通行を出すのは comm。"
  },
  {
    id: 42, cat: "1.03",
    q: "数値として大きい順に並べ替えるコマンドはどれか。",
    choices: ["sort -u", "sort -nr", "sort -nu", "sort -f"],
    answer: [1],
    exp: "-n（numeric）で数値として比べ、-r（reverse）で逆順にすると大きい順になる（-rn でも同じ）。-u（unique）は同じ行を1つにまとめる、-nu は数値の小さい順で重複を除く、-f（fold）は大文字・小文字を区別しない。-n が無いと 10 が 9 より前に来る（文字の順）。"
  },
  {
    id: 43, cat: "1.03",
    q: "ファイル中の小文字をすべて大文字に変換するコマンドはどれか。",
    choices: ["tr 'a-z' 'A-Z' < file.txt", "tr -u file.txt", "sed 's/a-z/A-Z/' file.txt", "tr 'A-Z' 'a-z' < file.txt"],
    answer: [0],
    exp: "tr（translate）は1つ目の文字の集まりを2つ目に置き換える。ファイル名は引数に取らず標準入力から読むので、< やパイプで渡す。'A-Z' 'a-z' の順に書くと逆に小文字にしてしまう。tr に -u は無い。sed の s/a-z/A-Z/ は「a-z」という文字列を「A-Z」に置き換えるだけ。-d で削除、-s で連続した文字をまとめる。"
  },
  {
    id: 44, cat: "1.03",
    q: "file.txt 内のすべての 'apple' を 'orange' に置換して表示するコマンドはどれか。",
    choices: [
      "sed 's/orange/apple/g' file.txt",
      "sed 's/apple/orange/g' file.txt",
      "sed 'g/apple/orange/' file.txt",
      "sed -n 's/apple/orange/g' file.txt"
    ],
    answer: [1],
    exp: "s（substitute）/置き換える前/置き換えた後/ の順で書き、最後の g（global）が無いと各行の最初の1つしか置き換わらない。順を逆にすると orange を apple にしてしまう。g は最後に付けるもので先頭には書かない。-n は自動の表示をやめるので、p を付けないと何も表示されない。ファイル自体を書き換えるなら -i。"
  },
  {
    id: 45, cat: "1.03",
    q: "grep で「パターンに一致しない行」を表示するオプションはどれか。",
    choices: ["-n", "-v", "-x", "-o"],
    answer: [1],
    exp: "-v（invert＝反転）はパターンに一致しない行を表示する。-n は行番号を付けて表示、-x は行全体が一致する行だけ、-o は行のうち一致した部分だけを表示する。ほかに -i（大文字・小文字を区別しない）、-c（行数）、-l（ファイル名だけ）、-r（ディレクトリの中まで）。"
  },
  {
    id: 46, cat: "1.03",
    q: "正規表現 '^root' が意味するものはどれか。",
    choices: ["root の直前に何か1文字がある行", "root で始まる行", "root で始まらない行", "root を2回以上含む行"],
    answer: [1],
    exp: "^（キャレット）は行の先頭を表すので '^root' は root で始まる行。$ は行の末尾で、'root$' は root で終わる行。[^r] のように [ ] の中の先頭に ^ を書くと「r 以外の1文字」という否定の意味になるので区別する。root で始まらない行を出すなら grep -v '^root'。"
  },
  {
    id: 47, cat: "1.03",
    q: "拡張正規表現（+、?、| など）をそのまま使える grep の呼び出し方はどれか。",
    choices: ["grep -e", "grep -E", "grep -G", "grep -R"],
    answer: [1],
    exp: "grep -E（Extended＝拡張。egrep と同じ）は +、?、|、( ) などの拡張正規表現をそのまま使える。-G は基本正規表現（既定）、小文字の -e は「次の引数がパターン」と示す指定（- で始まるパターンや複数のパターンに使う）、-R はディレクトリの中まで探す指定。正規表現を使わず文字通りに探すのは -F。"
  },
  {
    id: 48, cat: "1.03",
    q: "ログファイルに追記される内容をリアルタイムに表示し続けるコマンドはどれか。",
    choices: [
      "tail -c 100 /var/log/messages",
      "tail -f /var/log/messages",
      "head -n 20 /var/log/messages",
      "cat -n /var/log/messages"
    ],
    answer: [1],
    exp: "tail -f（follow＝追いかける）はファイルの最後を表示したまま待ち、追記された行をそのたびに表示する（Ctrl+C で終わる）。tail -c 100 は最後の100バイトを1回表示するだけ、head -n 20 は先頭の20行、cat -n は行番号を付けて全体を表示する。"
  },
  {
    id: 49, cat: "1.03",
    q: "ファイルの行数だけを表示するコマンドはどれか。",
    choices: ["wc -L file", "wc -l file", "nl file", "wc file"],
    answer: [1],
    exp: "wc -l（lines）は行数だけを表示する。-w は単語数、-c はバイト数、-m は文字数、大文字の -L はいちばん長い行の長さ。オプションを付けない wc は行数・単語数・バイト数を並べて表示する。nl は行番号を付けて中身を表示するもの。"
  },
  {
    id: 50, cat: "1.03",
    q: "viエディタで、変更内容を保存せずに強制的に終了するコマンドはどれか。",
    choices: [":q", ":q!", ":e!", ":wq!"],
    answer: [1],
    exp: ":q!（quit、! は強制）は変更を保存せずに終了する。:q は変更があると終了できず警告が出る。:e! は保存してある状態に戻すだけで終了しない。:wq! は強制的に書き込んで終了する（保存してしまう）。保存して終了は :wq、:x、ZZ。"
  },
  {
    id: 51, cat: "1.03",
    q: "viのコマンドモードで、カーソル行を削除する操作はどれか。",
    choices: ["D", "dd", "X", "u"],
    answer: [1],
    exp: "dd（delete）はカーソル行を1行まるごと削除する（消した行は p で貼り付けられる。3dd なら3行）。D はカーソル位置から行末までを削除して行そのものは残す。X はカーソルの左の1文字を削除（x は カーソル位置の1文字）。u（undo）は直前の操作の取り消し。"
  },
  {
    id: 52, cat: "1.03",
    q: "実行中の全プロセスを詳細に表示する、BSDオプション形式のコマンドはどれか。",
    choices: ["ps -e", "ps aux", "ps u", "pstree -p"],
    answer: [1],
    exp: "ps aux は BSD 形式（ハイフンなし）で、a（ほかのユーザーのものも）、u（ユーザーや CPU・メモリの使用率を含む詳しい表示）、x（端末を持たないものも）を組み合わせて全プロセスを詳しく出す。System V 形式なら ps -ef。ps -e は全プロセスだが表示は簡単、ps u は自分の端末のものだけ、pstree -p は親子関係の木を PID 付きで表示する。"
  },
  {
    id: 53, cat: "1.03",
    q: "kill コマンドでシグナルを指定しなかった場合に送られるシグナルはどれか。",
    choices: ["SIGSTOP (19)", "SIGCONT (18)", "SIGTERM (15)", "SIGTSTP (20)"],
    answer: [2],
    exp: "kill でシグナルを指定しないと SIGTERM（15、terminate＝終わらせる）が送られ、プロセスは後片付けをしてから終わる。SIGSTOP（19）は一時停止（無視できない）、SIGCONT（18）は再開、SIGTSTP（20）は Ctrl+Z の一時停止。ほかに SIGHUP（1）、SIGINT（2、Ctrl+C）、SIGKILL（9、強制終了）。一覧は kill -l。"
  },
  {
    id: 54, cat: "1.03",
    q: "プロセス名を指定してまとめてシグナルを送るコマンドはどれか（2つ選べ）。",
    choices: ["killall", "pkill", "pgrep", "renice"],
    answer: [0, 1],
    exp: "killall（全部 kill）と pkill（process kill）はプロセス名を指定してシグナルを送る（pkill は名前の一部でも一致、killall は名前全体が一致したもの）。pgrep は同じ条件で探して PID を表示するだけでシグナルは送らない。renice は動いているプロセスの優先度を変えるもの。PID で指定するのが kill。"
  },
  {
    id: 55, cat: "1.03",
    q: "Ctrl+Z でサスペンドしたジョブを、バックグラウンドで実行再開させるコマンドはどれか。",
    choices: ["run %1", "bg %1", "jobs -r %1", "disown %1"],
    answer: [1],
    exp: "Ctrl+Z で一時停止したジョブは bg（background）で裏で再開、fg（foreground）で前に戻して再開する。jobs はジョブの一覧を表示するだけ（-r は動いているものだけ）。disown はジョブをシェルの管理から外すもので再開はしない。run というコマンドは無い。"
  },
  {
    id: 56, cat: "1.03",
    q: "ログアウト後もコマンドの実行を継続させたい。適切な実行方法はどれか。",
    choices: ["nohup command &", "command &", "nice command &", "exec command"],
    answer: [0],
    exp: "nohup（no hangup）はログアウトしたときに送られる SIGHUP を無視させるので、端末を閉じてもコマンドが止まらない。& を付けて裏で動かす（出力は nohup.out）。& だけでは、ログアウトで SIGHUP を受けて止まる。nice は優先度を変えるだけ、exec は今のシェルをそのコマンドに置き換えるもの。"
  },
  {
    id: 57, cat: "1.03",
    q: "nice値に関する説明として正しいものはどれか。",
    choices: [
      "指定できる範囲は-20〜19で、値が大きいほど優先度が高い",
      "指定できる範囲は-20〜19で、値が小さいほど優先度が高い",
      "nice コマンドで値を指定しないと、優先度は変わらない（0 のまま）",
      "nice 値は CPU ではなくメモリの割り当て量を決める"
    ],
    answer: [1],
    exp: "nice 値（nice＝ほかに譲る）は -20（優先度がいちばん高い）から 19（いちばん低い）で、ふつうは 0。nice コマンドで -n を省くと 10 が足される（優先度が下がる）。値を下げて優先度を上げられるのは root だけ。CPU をどれだけ使わせるかの優先度で、メモリとは関係ない。動いているプロセスは renice で変える。"
  },
  {
    id: 58, cat: "1.03",
    q: "システムの物理メモリとスワップの使用状況を人間に読みやすい単位で表示するコマンドはどれか。",
    choices: ["free -h", "cat /proc/cpuinfo", "uptime", "ps -h"],
    answer: [0],
    exp: "free はメモリとスワップの合計・使用量・空きを表示し、-h（human readable）で K・M・G の単位にする（元の情報は /proc/meminfo）。/proc/cpuinfo は CPU の情報、uptime は起動してからの時間と平均負荷、ps -h は見出しの行を付けずにプロセスを表示する。"
  },
  {
    id: 59, cat: "1.03",
    q: "uptime コマンドで確認できない情報はどれか。",
    choices: ["現在の時刻", "起動してからの経過時間", "直近1分・5分・15分の平均負荷（ロードアベレージ）", "スワップの使用量"],
    answer: [3],
    exp: "uptime（up time＝稼働時間）は、今の時刻・起動してからの時間・ログインしているユーザーの数・直近1分／5分／15分のロードアベレージ（実行を待っているプロセスの平均の数）を1行で表示する。スワップの使用量は free や top、swapon -s で確かめる。"
  },
  {
    id: 60, cat: "1.03",
    q: "コマンド履歴に関する説明として正しいものはどれか。",
    choices: [
      "直前のコマンドを再実行するには !! を使う",
      "履歴は ~/.history に保存される",
      "Ctrl + H で履歴を新しいほうからさかのぼって検索できる",
      "!10 は最後から10番目のコマンドを実行する"
    ],
    answer: [0],
    exp: "!! は直前のコマンド、!n は履歴番号 n のコマンド、!-n は n 個前のコマンド、!文字列 はその文字列で始まる最近のコマンドを実行する。履歴をさかのぼって検索するのは Ctrl+R（Ctrl+H は1文字削除）。履歴は ~/.bash_history（HISTFILE で変更可）に保存される。"
  },
  {
    id: 61, cat: "1.03",
    q: "設定済みのエイリアス ll を一時的に解除するコマンドはどれか。",
    choices: ["unset -f ll", "unalias ll", "alias --remove ll", "noalias ll"],
    answer: [1],
    exp: "unalias（別名を外す）でエイリアスを解除する（-a ですべて）。unset -f はシェル関数を削除するもので、エイリアスは消えない。alias に --remove は無く、noalias というコマンドも無い。解除せずに1回だけ本来のコマンドを使うなら \\ll のように前に \\ を付ける。"
  },
  {
    id: 62, cat: "1.03",
    q: "コマンド which の説明として正しいものはどれか。",
    choices: ["ファイル名のデータベースからファイルを探す", "環境変数PATHの中からコマンドの実行ファイルを探して絶対パスを表示する", "コマンドの実行にかかった時間を表示する", "コマンドの短い説明を1行で表示する"],
    answer: [1],
    exp: "which（どれ？）は PATH に並んだディレクトリを順に探し、実行される外部コマンドの絶対パスを表示する（組み込みコマンドは見つからない）。データベースからファイルを探すのは locate、実行時間を計るのは time、1行の説明を出すのは whatis。組み込みかどうかを含めて調べるなら type。"
  },
  {
    id: 63, cat: "1.03",
    q: "テキストファイルを1000行ずつの複数ファイルに分割するコマンドはどれか。",
    choices: ["split -l 1000 file", "split -n 1000 file", "head -n 1000 file", "csplit file 1000"],
    answer: [0],
    exp: "split -l（lines）は指定した行数ごとにファイルを分ける（出力は xaa、xab… の名前。バイト数ごとなら -b）。-n は「いくつに分けるか」の数なので -n 1000 は1000個のファイルに分けてしまう。csplit file 1000 は1000行目の手前で2つに分けるだけ。head -n 1000 は先頭の1000行を表示するだけで分割はしない。"
  },

  /* ============ 1.04 リポジトリとパッケージ管理 ============ */
  {
    id: 64, cat: "1.04",
    q: "Debian系で、インストール済みパッケージに含まれるファイルの一覧を表示するコマンドはどれか。",
    choices: ["dpkg -s bash", "dpkg -L bash", "dpkg -I bash", "dpkg -p bash"],
    answer: [1],
    exp: "-L（--listfiles＝ファイル一覧。大文字）はインストール済みパッケージから入ったファイルを一覧表示する。-s（--status＝状態。小文字）はパッケージの状態・バージョン・依存関係などの情報、-I（--info）は .deb ファイルの情報、-p（--print-avail）は取得できるパッケージの情報を表示するもので、ファイルの一覧は出ない。小文字の -l（list）はパッケージの一覧なので -L との違いに注意。"
  },
  {
    id: 65, cat: "1.04",
    q: "ファイル /bin/ls がどのパッケージによって提供されているかを調べるコマンドはどれか（Debian系）。",
    choices: ["dpkg -S /bin/ls", "dpkg -s /bin/ls", "dpkg -l /bin/ls", "apt-file list /bin/ls"],
    answer: [0],
    exp: "dpkg -S（--search＝探す。大文字）はファイルのパスから、それを入れたパッケージを探す。RPM系では rpm -qf /bin/ls。小文字の -s（--status）はパッケージ名を指定して状態を見るもの、-l はパッケージの一覧。apt-file list はパッケージ名を指定してそのパッケージに含まれるファイルを表示するもので、向きが逆（ファイルから探すなら apt-file search）。"
  },
  {
    id: 66, cat: "1.04",
    q: "Debian系で、設定ファイルも含めてパッケージを完全に削除するコマンドはどれか。",
    choices: ["dpkg -p pkg", "dpkg -P pkg", "dpkg -R pkg", "dpkg --unpack pkg"],
    answer: [1],
    exp: "-P（--purge＝一掃する。大文字）は設定ファイルも含めて完全に削除する。設定ファイルを残して削除するのは -r（--remove）。小文字の -p（--print-avail）はパッケージの情報を表示するだけ、-R（--recursive）はディレクトリ内を再帰的に処理する指定、--unpack は .deb を展開するだけ（設定はしない）。apt では apt purge / apt remove が対応する。"
  },
  {
    id: 67, cat: "1.04",
    q: "apt-get update の動作として正しいものはどれか。",
    choices: [
      "インストール済みのパッケージを、依存関係の変化に合わせて追加・削除しながら最新にする",
      "リポジトリのパッケージ情報（インデックス）を取得して更新する",
      "apt-get コマンド自体を最新のバージョンに更新する",
      "/etc/apt/sources.list を書き換えて新しいリポジトリを追加する"
    ],
    answer: [1],
    exp: "update（情報の更新）はリポジトリからパッケージの一覧とバージョン情報を取り直すだけで、パッケージそのものは変わらない。インストールやアップグレードの前に実行する。依存関係に合わせて追加・削除しながら全体を更新するのは dist-upgrade（apt では full-upgrade）。リポジトリの追加は sources.list を自分で編集する作業で、update はその内容を読んで情報を取りに行くだけ。"
  },
  {
    id: 68, cat: "1.04",
    q: "APTが参照するリポジトリを記述する主要な設定ファイルはどれか。",
    choices: ["/etc/apt/preferences", "/etc/apt/sources.list", "/etc/apt/repositories", "/etc/dpkg/sources.list"],
    answer: [1],
    exp: "/etc/apt/sources.list（sources＝供給元）と /etc/apt/sources.list.d/ 以下のファイルにリポジトリを書く。1行は deb（または deb-src）・URI・バージョン名・コンポーネント（main など）の順。/etc/apt/preferences は同じパッケージの複数のバージョンからどれを優先するかを決める設定（ピン留め）。/etc/apt/repositories や /etc/dpkg/sources.list というファイルは無く、dpkg はそもそもリポジトリを扱わない。"
  },
  {
    id: 69, cat: "1.04",
    q: "キーワードからパッケージを検索する apt のコマンドはどれか。",
    choices: ["apt-cache search キーワード", "apt-cache showpkg キーワード", "apt-file search キーワード", "dpkg -S キーワード"],
    answer: [0],
    exp: "apt-cache search（探す）はパッケージ名と説明文からキーワードで検索する（apt search も同じ）。apt-cache showpkg は指定したパッケージの詳しい情報（バージョンや逆依存など）を表示するもので、検索ではない。apt-file search はファイル名を含むパッケージを探す。dpkg -S もファイル名から提供元を探すが、対象はインストール済みのパッケージだけ。"
  },
  {
    id: 70, cat: "1.04",
    q: "RPM系で、インストール済みの全パッケージを一覧表示するコマンドはどれか。",
    choices: ["rpm -qa", "rpm -qR", "rpm -qc", "rpm -qd"],
    answer: [0],
    exp: "-q（query＝問い合わせ）に -a（all＝全部）を付けると、インストール済みの全パッケージを一覧表示する（rpm -qa | grep bash のように絞り込むことが多い）。-qR（Requires＝必要とするもの）は依存しているもの、-qc（configfiles）は設定ファイルだけ、-qd（docfiles）はドキュメントだけを、指定したパッケージについて表示する。"
  },
  {
    id: 71, cat: "1.04",
    q: "rpm コマンドの -Uvh と -ivh の違いとして正しいものはどれか。",
    choices: [
      "-U は未インストールでもインストールし、既存があればアップグレードする",
      "-U はリポジトリから最新版を探してダウンロードし、-i は手元のファイルを使う",
      "-U は設定ファイルを必ず初期状態に戻し、-i は設定ファイルを残す",
      "-U は複数のパッケージを一度に指定できるが、-i は1つしか指定できない"
    ],
    answer: [0],
    exp: "-U（Upgrade＝更新）はインストール済みならアップグレード、未インストールなら新規インストールする。-i（install）は新規インストール用。rpm はリポジトリを使わず、どちらも手元の .rpm ファイルを指定する（リポジトリから取ってくるのは yum / dnf）。どちらも複数のファイルを一度に指定でき、変更済みの設定ファイルを勝手に初期化することもない。-v（verbose＝詳細）と -h（hash＝# で進捗表示）は共通で、インストール済みのときだけ更新するのは -F（Freshen）。"
  },
  {
    id: 72, cat: "1.04",
    q: "指定したファイルを含むパッケージをリポジトリから探す yum のサブコマンドはどれか。",
    choices: ["yum deplist", "yum provides", "yum repolist", "yum history"],
    answer: [1],
    exp: "yum provides（提供する。whatprovides も同じ）は、ファイルや機能を提供するパッケージをリポジトリから探す（インストールしていなくても見つかる）。deplist は指定したパッケージが依存しているものの一覧、repolist は有効なリポジトリの一覧、history はこれまでのインストールや削除の履歴を表示する。"
  },
  {
    id: 73, cat: "1.04",
    q: "yumが参照するリポジトリ定義ファイルが配置されるディレクトリはどれか。",
    choices: ["/etc/yum/repos/", "/etc/yum.repos.d/", "/etc/apt/sources.list.d/", "/var/lib/rpm/"],
    answer: [1],
    exp: "/etc/yum.repos.d/（repositories＝供給元）に拡張子 .repo のファイルを置いてリポジトリを定義する。yum 全体の設定は /etc/yum.conf。dnf も同じディレクトリを使う。/etc/apt/sources.list.d/ は Debian 系（APT）のリポジトリ設定、/var/lib/rpm/ はインストール済みパッケージの情報を記録した RPM データベースの場所。/etc/yum/repos/ は無い。"
  },
  {
    id: 74, cat: "1.04",
    q: "RHEL 8 / CentOS 8 以降で、yum の後継として使われるパッケージ管理コマンドはどれか。",
    choices: ["dnf", "up2date", "yumdownloader", "rpmbuild"],
    answer: [0],
    exp: "dnf（Dandified YUM）は yum の後継で、install / remove / update / search / info などのサブコマンドは yum とほぼ同じ（yum が dnf への別名になっている）。up2date は RHEL 4 ごろまでの古い更新ツール、yumdownloader は .rpm ファイルをダウンロードするだけのコマンド、rpmbuild は RPM パッケージを作るコマンド。"
  },
  {
    id: 75, cat: "1.04",
    q: "RPMパッケージがインストール後に改ざん・変更されていないか検証するコマンドはどれか。",
    choices: ["rpm -V パッケージ名", "rpm -K パッケージ名", "rpm -qR パッケージ名", "rpm -F パッケージ名"],
    answer: [0],
    exp: "-V（Verify＝検証）はインストール時に記録した情報とファイルの今の状態を比べ、S（Size＝サイズ）、M（Mode＝モード）、5（ダイジェスト）、T（Time＝更新時刻）などの違いを表示する。-K（--checksig）はこれからインストールする .rpm ファイルの署名とダイジェストを確かめるもので、インストール後のファイルは調べない。-qR は依存しているもの、-F（Freshen）はインストール済みのときだけアップグレード。"
  },

  /* ============ 1.05 ハードウェア・ディスク・ファイルシステム ============ */
  {
    id: 76, cat: "1.05",
    q: "PCI接続されたデバイスの一覧を表示するコマンドはどれか。",
    choices: ["lscpu", "lspci", "lsdev", "lsof"],
    answer: [1],
    exp: "lspci（list PCI）は PCI バスにつながったデバイス（グラフィック・ネットワーク・ストレージのコントローラなど）を表示する（-v で詳しく、-k で使っているドライバ）。lscpu は CPU の情報、lsdev は /proc から集めた IRQ・I/O ポート・DMA の一覧、lsof は開かれているファイルの一覧。USB 機器なら lsusb。"
  },
  {
    id: 77, cat: "1.05",
    q: "現在ロードされているカーネルモジュールの一覧を表示するコマンドはどれか。また、その情報源となるファイルはどれか。",
    choices: ["lsmod / /proc/modules", "modinfo / /proc/modules", "lsmod / /proc/devices", "rmmod / /sys/module"],
    answer: [0],
    exp: "lsmod（list modules）は /proc/modules の内容を見やすく整形して表示する。modinfo はモジュール1つの詳しい情報（説明・作者・パラメータ・依存）を表示するコマンド、/proc/devices はカーネルが登録しているデバイスの種類と番号の一覧、rmmod はモジュールを外すコマンド。/sys/module にもモジュールの情報があるが lsmod の元ではない。"
  },
  {
    id: 78, cat: "1.05",
    q: "依存関係にあるモジュールも含めてカーネルモジュールをロードするコマンドはどれか。",
    choices: ["modinfo", "modprobe", "lsmod", "sysctl"],
    answer: [1],
    exp: "modprobe（module probe）は modules.dep を見て、依存しているモジュールも自動でロードする（-r で外す）。modinfo はモジュールの情報を表示するだけ、lsmod はロード済みモジュールの一覧、sysctl はカーネルのパラメータを表示・変更するコマンド。依存を解決せずに1つだけ入れるのは insmod。"
  },
  {
    id: 79, cat: "1.05",
    q: "CPUの種類やクロック、コア数などの情報が記録されているファイルはどれか。",
    choices: ["/proc/cpuinfo", "/proc/ioports", "/proc/dma", "/proc/version"],
    answer: [0],
    exp: "/proc 以下はカーネルの情報を見せる仮想ファイル。cpuinfo は CPU の種類・クロック・コア数、ioports は I/O ポートのアドレスの割り当て、dma は DMA チャネルの使用状況、version はカーネルのバージョン。ほかに meminfo（メモリ）、interrupts（割り込み）、modules（ロード済みモジュール）、swaps（スワップ）がよく出る。"
  },
  {
    id: 80, cat: "1.05",
    q: "udev の説明として正しいものはどれか。",
    choices: [
      "デバイスの情報をアプリケーションに知らせるためのメッセージの仕組み（メッセージバス）である",
      "デバイスの接続・切断を検知して /dev 以下のデバイスファイルを動的に管理する",
      "カーネルが認識したデバイスの情報を仮想ファイルとして /sys に公開するファイルシステムである",
      "/proc 以下にプロセスやカーネルの情報を作る仕組みである"
    ],
    answer: [1],
    exp: "udev（userspace device）はカーネルからの通知を受け、/sys の情報を元に /dev のデバイスファイルを作ったり消したりする（ルールは /etc/udev/rules.d/）。アプリケーションに知らせるメッセージバスは D-Bus、/sys に情報を出すファイルシステムは sysfs、/proc を作るのは procfs。流れは「接続 → カーネルが sysfs に情報 → udev が /dev に作成 → D-Bus でアプリに通知」。"
  },
  {
    id: 81, cat: "1.05",
    q: "MBR形式のパーティションに関する説明として正しいものはどれか。",
    choices: [
      "基本パーティションは最大4つまで作成できる",
      "論理パーティションは最大4つまでしか作成できない",
      "パーティションの情報はディスクの最後にも予備として保存される",
      "UEFI のマシンでなければ起動に使えない"
    ],
    answer: [0],
    exp: "MBR（Master Boot Record）はディスク先頭の512バイトにパーティション情報を持ち、基本パーティションは最大4つ（うち1つを拡張パーティションにすると、その中に論理パーティションを5番以降として複数作れる）。扱えるのは約2TBまで。ディスクの最後に予備の情報を持つのは GPT。MBR は BIOS での起動に使う方式。"
  },
  {
    id: 82, cat: "1.05",
    q: "GPT形式のパーティションを操作できるコマンドの組み合わせとして適切なものはどれか。",
    choices: ["mkswap と swapon", "gdisk と parted", "blkid と lsblk", "lvcreate と vgcreate"],
    answer: [1],
    exp: "gdisk（GPT fdisk）は GPT 用の対話型パーティションツール、parted（partition editor）は MBR と GPT の両方を扱える（最近の fdisk も GPT に対応）。mkswap と swapon はスワップの作成と有効化、blkid と lsblk はデバイスの情報を表示するだけ、lvcreate と vgcreate は LVM の論理ボリュームとボリュームグループを作るコマンドで、パーティションテーブルは操作しない。"
  },
  {
    id: 83, cat: "1.05",
    q: "/dev/sdb1 に ext4 ファイルシステムを作成するコマンドとして誤っているものはどれか。",
    choices: [
      "mkfs -t ext4 -L data /dev/sdb1",
      "mkfs.ext4 -L data /dev/sdb1",
      "mke2fs -t ext4 -L data /dev/sdb1",
      "fsck -t ext4 /dev/sdb1"
    ],
    answer: [3],
    exp: "fsck（filesystem check）はファイルシステムの検査・修復を行うコマンドで、作成はしない。mkfs -t ext4 は内部で mkfs.ext4 を呼び、mke2fs は ext2/3/4 を作る本体なので、3つとも ext4 を作れる。-L（Label）を付けると作るときにラベルも付けられる（あとから付けるなら tune2fs -L や e2label）。"
  },
  {
    id: 84, cat: "1.05",
    q: "ファイルシステムの検査・修復（fsck）を行う際の注意点として正しいものはどれか。",
    choices: [
      "ルートファイルシステムは、使っている状態のまま fsck -f で検査するのがよい",
      "対象ファイルシステムをアンマウントしてから実行する",
      "検査の結果は /etc/fstab の第6フィールドに書き込まれる",
      "fsck を実行するとファイルシステムが作り直され、中のデータは消える"
    ],
    answer: [1],
    exp: "マウント中のファイルシステムを fsck するとデータが壊れるおそれがあるので、アンマウントしてから（ルートはシングルユーザーモードや起動時のチェック、レスキュー環境で）行う。fstab の第6フィールドは起動時に fsck する順番を決めるもので、結果が書き込まれるわけではない。fsck は修復であって作り直し（mkfs）ではない。-y で全部 yes、-f で強制的に検査。"
  },
  {
    id: 85, cat: "1.05",
    q: "ext系ファイルシステムのラベルや最大マウント回数などのパラメータを変更するコマンドはどれか。",
    choices: ["xfs_admin", "tune2fs", "mke2fs", "resize2fs"],
    answer: [1],
    exp: "tune2fs（tune＝調整する）は作成済みの ext 系ファイルシステムの設定を変える。-L でラベル、-c で最大マウント回数、-i でチェックの間隔、-j でジャーナルの追加（ext2 → ext3）。xfs_admin は XFS 用の設定変更コマンドで ext 系には使えない。mke2fs は新しく作るコマンド（作り直すと中身は消える）、resize2fs は大きさを変えるコマンド。"
  },
  {
    id: 86, cat: "1.05",
    q: "/etc/fstab の各行に記述するフィールドの順序として正しいものはどれか。",
    choices: [
      "デバイス、マウントポイント、ファイルシステムの種類、マウントオプション、dumpの要否、fsckの順序",
      "マウントポイント、デバイス、ファイルシステムの種類、マウントオプション、dumpの要否、fsckの順序",
      "デバイス、マウントポイント、ファイルシステムの種類、マウントオプション、fsckの順序、dumpの要否",
      "デバイス、ファイルシステムの種類、マウントポイント、マウントオプション、dumpの要否、fsckの順序"
    ],
    answer: [0],
    exp: "6つの欄は「デバイス（UUID= や LABEL= も可）／マウントポイント／種類／オプション／dump（バックアップするか）／fsck の順番」。覚え方は「何を・どこに・何として・どうやって」のあとに数字が2つ（dump が先）。第6欄は 0＝検査しない、1＝ルート、2＝その他。オプションは defaults、ro、noauto、user などをカンマで区切る。"
  },
  {
    id: 87, cat: "1.05",
    q: "/etc/fstab に記述されたファイルシステムのうち、未マウントのものをすべてマウントするコマンドはどれか。",
    choices: ["mount -a", "mount -l", "mount -f", "swapon -a"],
    answer: [0],
    exp: "mount -a（all）は /etc/fstab にあるもの（noauto を除く）をまとめてマウントする。fstab を書き換えたあとの確認にも使う。mount -l はマウント中の一覧をラベル付きで表示、mount -f（fake）は実際にはマウントせず記録だけするふり、swapon -a は fstab のスワップをまとめて有効にするもの。"
  },
  {
    id: 88, cat: "1.05",
    q: "ブロックデバイスのUUIDやファイルシステムの種類を確認するコマンドはどれか。",
    choices: ["blkid", "uuidgen", "lspci -v", "swapon -s"],
    answer: [0],
    exp: "blkid（block id）は各ブロックデバイスの UUID・LABEL・TYPE（ファイルシステムの種類）を表示する。/etc/fstab に UUID で書くときに使う。lsblk -f でも同じような情報が見られる。uuidgen は新しい UUID を作って表示するだけで、デバイスの UUID ではない。lspci -v は PCI 機器の詳細、swapon -s は有効なスワップの一覧。"
  },
  {
    id: 89, cat: "1.05",
    q: "ファイルシステムのiノードの使用状況を表示するコマンドはどれか。",
    choices: ["ls -i /", "df -i", "df -a", "lsblk -i"],
    answer: [1],
    exp: "df -i（inode）はファイルシステムごとの iノードの総数・使用数・使用率を表示する。容量が空いていても iノードを使い切るとファイルを作れなくなる。ls -i は個々のファイルの iノード番号を表示するだけ、df -a は普段は省かれる特殊なファイルシステムも含めて容量を表示、lsblk -i はツリーを ASCII 文字で描く指定。"
  },
  {
    id: 90, cat: "1.05",
    q: "/home ディレクトリ全体の使用容量の合計だけを表示するコマンドはどれか。",
    choices: ["du -sh /home", "du -ch /home", "df -h /home", "ls -sh /home"],
    answer: [0],
    exp: "du -s（summarize＝合計だけ）はディレクトリ全体の合計だけを表示し、-h（human readable）で K・M・G の単位にする。du -c（total）はふだんどおり中のディレクトリを全部表示したうえで最後に合計を足すもの。df -h /home は /home があるファイルシステム全体の使用量で、ディレクトリの合計ではない。ls -sh は各ファイルの大きさを並べるだけ。"
  },
  {
    id: 91, cat: "1.05",
    q: "パーティション /dev/sdb2 をスワップ領域として利用可能にする手順の組み合わせとして正しいものはどれか。",
    choices: [
      "mkswap /dev/sdb2 の後に swapon /dev/sdb2",
      "mkswap /dev/sdb2 の後に mount -t swap /dev/sdb2 /swap",
      "swapon /dev/sdb2 だけを実行する（初期化は自動で行われる）",
      "mke2fs -t swap /dev/sdb2 の後に swapon /dev/sdb2"
    ],
    answer: [0],
    exp: "mkswap（make swap）でスワップ領域として初期化し、swapon（swap on）で有効にする。スワップはマウントするものではなく、mkswap を済ませていないと swapon はエラーになる。mke2fs は ext 系のファイルシステムを作るコマンドでスワップは作れない。起動時から使うには /etc/fstab に「UUID=… swap swap defaults 0 0」のように書く。"
  },
  {
    id: 92, cat: "1.05",
    q: "現在有効なスワップ領域とその使用状況を確認する方法として適切なものを2つ選べ。",
    choices: ["swapon -s", "cat /proc/swaps", "cat /etc/swaps", "df -h"],
    answer: [0, 1],
    exp: "swapon -s（summary＝要約。--show でもよい）は /proc/swaps の内容を表示する。どちらも有効なスワップ領域とサイズ・使用量が分かる。free でもスワップの合計と使用量が見られる。/etc/swaps というファイルは無く（設定は /etc/fstab）、df はマウントしたファイルシステムの使用量を出すのでスワップは表示されない。"
  },
  {
    id: 93, cat: "1.05",
    q: "ユーザーごとのディスク使用量を制限するクォータ機能で、編集用のコマンドはどれか。",
    choices: ["quota", "edquota", "quotaoff", "warnquota"],
    answer: [1],
    exp: "edquota（edit quota）はユーザーやグループのクォータの上限をエディタで編集する。quota は自分（root なら指定したユーザー）の使用量と上限を表示するだけ、quotaoff はクォータを無効にする、warnquota は上限を超えたユーザーにメールで警告する。準備は quotacheck（集計）→ quotaon（有効化）、全体の報告は repquota。"
  },
  {
    id: 94, cat: "1.05",
    q: "XFSファイルシステムの情報を表示するコマンドはどれか。",
    choices: ["xfs_info", "xfs_repair", "xfs_growfs", "xfs_fsr"],
    answer: [0],
    exp: "XFS は専用のコマンドで管理する。xfs_info（情報）はブロックサイズなどの情報を表示、xfs_repair（修復）は検査と修復、xfs_growfs（広げる）はファイルシステムの拡張（XFS は縮小できない）、xfs_fsr は断片化の解消、xfs_admin はラベルや UUID の変更。ext 系の dumpe2fs・tune2fs・e2fsck は XFS には使えない。"
  },
  {
    id: 95, cat: "1.05",
    q: "ISOイメージファイル image.iso を /mnt にマウントするコマンドはどれか。",
    choices: ["mount -o loop image.iso /mnt", "losetup image.iso /mnt", "mount -o iso image.iso /mnt", "cp image.iso /mnt"],
    answer: [0],
    exp: "ファイルをディスクのように扱うにはループデバイスを使うので、-o loop（loopback）を付けてマウントする（最近はファイルを指定すると自動で付く）。losetup はループデバイスとファイルを結び付けるコマンドで、マウントポイントは取らない。-o に iso というオプションは無い（種類の指定なら -t iso9660）。cp はファイルをコピーするだけで中は見えない。"
  },
  {
    id: 96, cat: "1.05",
    q: "ジャーナリング機能を持つファイルシステムの利点として正しいものはどれか。",
    choices: [
      "ファイルを書き込むたびに、内容が自動でバックアップされる",
      "システム障害後の整合性チェックが短時間で完了する",
      "削除したファイルをジャーナルから元に戻せる",
      "ext2 も含め、Linux のすべてのファイルシステムが持つ機能である"
    ],
    answer: [1],
    exp: "ジャーナル（journal＝日誌）にこれから行う変更を先に記録するので、突然の電源断のあともジャーナルを見直すだけで整合性を取り戻せ、全体の検査が要らない。ファイルのバックアップや削除の取り消しの機能ではない。ext3・ext4・XFS などが持ち、ext2 は持たない（tune2fs -j で ext2 にジャーナルを足すと ext3 になる）。"
  }

]);
