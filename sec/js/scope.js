/* scope.js — 公式の出題範囲（IPA 情報処理安全確保支援士試験 シラバス案 Ver.2.0.2、2026-12 確認）の用語と、説明している単元。
 * 書き方：'表示する名前|ほかの書き方>単元のid'。tools/sec_check.mjs が、用語が単元の本文に本当に出てくるかを確かめる。 */
window.SEC_SCOPE = [
  { code: '23-1', name: '脅威と脆弱性', terms: [
    "脅威>protect", "脆弱性>protect", "なりすまし>protect", "改ざん>protect", "盗聴>protect", "情報漏えい>protect", "攻撃対象領域（アタックサーフェス）|攻撃対象領域>protect", "ビジネスメール詐欺（BEC）|ビジネスメール詐欺>steps", "ソーシャルエンジニアリング>steps", "攻撃ベクトル>steps", "ダークウェブ>steps", "ハクティビズム>steps", "踏み台>steps", "脅威モデリング>build", "STRIDE>build", "脅威シナリオ>build", "OWASP Top 10>build", "セキュリティホール>build", "情報セキュリティ10大脅威>orgs", "RAT|遠隔操作>malware", "リバースシェル>malware", "ステルス技術|検出をのがれる>malware", "ポリモーフィック型>malware", "メタモーフィック型>malware", "ファイルレスマルウェア|ファイルレス>malware", "エクスプロイトコード>malware", "ランサムウェア>ransom", "RaaS>ransom", "イニシャルアクセスブローカー>ransom", "二重恐喝（多重恐喝）|二重恐喝>ransom", "人的脆弱性>people", "不正のトライアングル>people", "内部統制の不備>audit", "シャドーIT>zero", "認可・権限の不備|認可の不備>rights", "アクセス権の誤設定>rights", "不適切な入力確認|入力確認>inject", "パスワードのハードコード|ハードコード>keys", "重要情報の平文での保存|平文>keys", "認証バイパス>web", "レースコンディション>overflow", "OWASP API Security Top 10>lend", "OWASP Top 10 for LLM Applications>ai"
  ] },
  { code: '23-2', name: '攻撃手法', terms: [
    "サイバーキルチェーン>steps", "MITRE ATT&CK|ATT&CK>steps", "戦術・技術・手順（TTP）|TTP>steps", "偵察（フットプリンティング）|フットプリンティング>steps", "初期侵入>steps", "権限昇格>steps", "永続化>steps", "ラテラルムーブメント>steps", "C2（Command and Control）|C2>steps", "持ち出し（Exfiltration）|持ち出し>steps", "フィッシング>steps", "スミッシング>steps", "標的型攻撃>steps", "SEOポイズニング>steps", "ドライブバイダウンロード>steps", "ポートスキャン>tcp", "ブルートフォース攻撃>password", "リバースブルートフォース攻撃>password", "レインボーテーブル攻撃|レインボーテーブル>password", "クレデンシャルスタッフィング>password", "MFA疲労攻撃>factor", "プッシュ通知爆撃>factor", "セッションハイジャック>web", "セッション固定化攻撃>web", "リプレイ攻撃>mac", "SQLインジェクション>inject", "OSコマンドインジェクション>inject", "HTTPヘッダインジェクション>inject", "ディレクトリトラバーサル>inject", "クロスサイトスクリプティング>xss", "反射型>xss", "格納型>xss", "DOM型>xss", "クロスサイトリクエストフォージェリ（CSRF）|CSRF>csrf", "オープンリダイレクト>csrf", "クリックジャッキング>csrf", "バッファオーバーフロー>overflow", "第三者中継（オープンリレー）|オープンリレー>mail", "IPスプーフィング>packet", "DNSキャッシュポイズニング>dns", "オープンリゾルバ>dns", "DDoS攻撃>flood", "マルチベクトル型>flood", "リフレクション攻撃>flood", "DNSアンプ攻撃>flood", "AIによる攻撃の高度化>ai", "ディープフェイク>ai", "プロンプトインジェクション（直接・間接）|間接プロンプトインジェクション>ai", "ジェイルブレイク>ai", "敵対的サンプル>ai", "データポイズニング>ai", "モデルインバージョン攻撃>ai", "メンバーシップ推測攻撃>ai", "モデル窃取>ai", "システムプロンプトの窃取|システムプロンプト>ai", "ソフトウェアサプライチェーン攻撃>supply", "CI/CDパイプラインの侵害|CI/CD>supply", "依存関係混同>supply", "タイポスクワッティング>supply", "OSSメンテナアカウントの乗っ取り|メンテナ>supply", "サイドチャネル攻撃>leak", "タイミング攻撃>leak", "電力解析攻撃>leak", "エアギャップに対する攻撃|エアギャップ>leak", "ダウングレード攻撃>tls", "バージョンロールバック攻撃>tls"
  ] },
  { code: '24-1', name: '情報セキュリティの考え方', terms: [
    "機密性>protect", "完全性>protect", "可用性>protect", "真正性>protect", "責任追跡性>protect", "否認防止>protect", "信頼性>protect", "多層防御>protect", "セキュア・バイ・デフォルト>protect", "最小権限の原則>protect", "フェイルセーフ>protect", "フェイルセキュア>protect", "セキュリティ・バイ・デザイン>build", "リスクマネジメント>risk", "JIS Q 31000>risk", "情報セキュリティ事象>risk", "情報セキュリティインシデント>risk", "need-to-knowの原則|need-to-know>rights", "責任共有モデル>cloud"
  ] },
  { code: '24-2', name: 'リスクマネジメント', terms: [
    "情報資産台帳>risk", "オペレーショナルリスク>risk", "サプライチェーンリスク>risk", "地政学的リスク>risk", "年間予想損失額（ALE）|ALE>risk", "単一損失予想額（SLE）|SLE>risk", "年間発生率（ARO）|ARO>risk", "ベースラインアプローチ>risk", "非形式的アプローチ>risk", "詳細リスク分析>risk", "組合せアプローチ>risk", "ISO/IEC 27005>risk", "リスク基準>risk", "リスク受容基準>risk", "リスクレベル>risk", "リスクマトリックス>risk", "リスク所有者>risk", "リスク源>risk", "リスク特定>risk", "リスク分析>risk", "リスク評価>risk", "リスク選好>risk", "定性的分析>risk", "定量的分析>risk", "リスクコントロール>risk", "リスク対応計画>risk", "リスク登録簿>risk", "リスクコミュニケーション>risk", "リスク回避>risk", "リスク低減>risk", "リスク移転（共有）|リスク移転>risk", "リスク保有（受容）|リスク保有>risk", "残留リスク>risk"
  ] },
  { code: '24-3', name: '情報セキュリティ諸規程', terms: [
    "情報セキュリティ方針>isms", "情報セキュリティポリシー>isms", "インシデント対応規程>isms", "プライバシーポリシー>isms"
  ] },
  { code: '24-4', name: '関連組織・関連制度', terms: [
    "情報セキュリティ委員会>isms", "CSIRT>respond", "PSIRT>respond", "SOC>respond", "連絡窓口（abuse@・noc@・security@）|abuse@>respond", "サイバーセキュリティ戦略本部>orgs", "国家サイバー統括室（NCO）|国家サイバー統括室>orgs", "JPCERTコーディネーションセンター|JPCERT>orgs", "FIRST>orgs", "ISAC>orgs", "NIST>orgs", "MITRE>orgs", "コンピュータ不正アクセス届出制度|不正アクセス届出>orgs", "コンピュータウイルス届出制度|ウイルス届出>orgs", "情報セキュリティサービス基準>orgs", "SCS評価制度>orgs", "ISMAP>orgs", "政府機関等の統一基準群|統一基準群>orgs", "サイバーセキュリティ経営ガイドライン>orgs", "中小企業の情報セキュリティ対策ガイドライン>orgs", "NISTサイバーセキュリティフレームワーク|サイバーセキュリティフレームワーク>orgs", "NIST SP 800シリーズ|SP 800>orgs", "AI事業者ガイドライン>orgs", "つながる世界の開発指針>orgs", "IoT開発におけるセキュリティ設計の手引き|セキュリティ設計の手引き>orgs", "被害情報の共有・公表ガイダンス|公表ガイダンス>orgs", "情報セキュリティ早期警戒パートナーシップ>vuln", "ISO/IEC 29147>vuln", "ISO/IEC 30111>vuln", "CRYPTREC>judge", "JIS Q 27701>isms", "ISO/IEC 42001>isms"
  ] },
  { code: '24-5', name: '情報セキュリティマネジメントシステム', terms: [
    "ISMS適用範囲|適用範囲>isms", "管理策タイプ（予防・検知・是正）|是正>isms", "ISMS適合性評価制度>isms", "ISMS認証>isms", "JIS Q 27001>isms", "JIS Q 27002>isms", "情報セキュリティガバナンス>isms", "JIS Q 27014>isms", "JIS Q 27017>isms"
  ] },
  { code: '24-6', name: '情報セキュリティ管理策', terms: [
    "組織的管理策>isms", "人的管理策>isms", "物理的管理策>isms", "技術的管理策>isms", "情報の分類>isms", "情報のラベル付け|ラベル>isms", "情報の転送>isms", "供給者関係|供給者>isms", "独立したレビュー>isms", "操作手順書>isms", "資産の返却>isms", "職務の分離>people", "選考>people", "懲戒手続>people", "雇用の終了後の責任|雇用の終了>people", "リモートワーク>people", "クリアデスク・クリアスクリーン|クリアデスク>people", "記憶媒体>people", "ケーブル配線のセキュリティ|ケーブル>people", "装置の保守>people", "装置の処分・再利用|処分>people", "物理的セキュリティ境界>people", "特権的アクセス権>rights", "特権的なユーティリティプログラム|特権的なユーティリティ>rights", "識別情報の管理|識別情報>rights", "認証情報>rights", "ログ取得|ログ>log", "監視活動|監視>log", "クロックの同期>log", "ウェブフィルタリング>log", "ネットワークの分離|分離>zero", "開発・テスト・本番環境の分離|本番環境>build", "変更管理>build", "テスト用情報>build", "外部委託による開発|外部委託>build", "事業継続のためのICTの備え|事業継続>spare", "冗長性|冗長>spare", "知的財産権|著作権>law", "記録の保護>law"
  ] },
  { code: '25-1', name: '組織的管理策に関する技術・手法', terms: [
    "脅威インテリジェンス>intel", "OSINT>intel", "IoC>intel", "STIX>intel", "TAXII>intel", "TLP>intel", "脅威ハンティング>intel", "テイクダウン>intel", "インシデントハンドリング>respond", "封じ込め>respond", "根絶>respond", "復旧>respond", "事後対応>respond", "トリアージ>respond", "インシデントレスポンス計画（IRP）|IRP>respond", "CSIRTマテリアル>respond", "法令に基づく報告と本人への通知|本人への通知>respond", "公表の判断と広報|公表>respond", "サイバー保険>risk", "RTO>spare", "RPO>spare", "代替サイト>spare", "ホットサイト>spare", "コールドサイト>spare"
  ] },
  { code: '25-2', name: '人的管理策に関する技術・手法', terms: [
    "組織における内部不正防止ガイドライン|内部不正防止ガイドライン>people", "標的型メールの訓練|標的型メール>people", "机上演習>people", "セキュリティクリアランス>people", "秘密保持契約>people", "誓約書>people", "レッドチーム演習|レッドチーム>build", "UEBA>log"
  ] },
  { code: '25-3', name: '物理的管理策に関する技術・手法', terms: [
    "セキュリティゾーニング|ゾーニング>people", "入退管理システム|入退管理>people", "アンチパスバック>people", "MDM>people", "サポートユーティリティ>spare"
  ] },
  { code: '25-4', name: '情報アクセスの管理', terms: [
    "強制アクセス制御（MAC）|強制アクセス制御>rights", "任意アクセス制御（DAC）|任意アクセス制御>rights", "ロールベースアクセス制御（RBAC）|RBAC>rights", "属性ベースアクセス制御（ABAC）|ABAC>rights", "最小特権>rights", "特権アクセス管理（PAM）|PAM>rights", "セキュアOS>rights", "ストレージ暗号化>keys", "ファイル暗号化>keys", "データベース暗号化>db", "デジタル署名>sign", "コードサイニング>sign", "メッセージ認証符号（MAC）|メッセージ認証符号>mac", "HMAC>mac", "エンティティ認証>mac", "DNSSEC>dns", "多要素認証>factor", "多段階認証>factor", "リスクベース認証>factor", "ワンタイムコード>factor", "フィッシング耐性のある認証|フィッシング耐性>fido", "FIDO2>fido", "WebAuthn>fido", "CTAP>fido", "パスキー>fido", "パスワードレス認証|パスワードレス>fido", "Kerberos方式|Kerberos>ticket", "LDAP>ticket", "シングルサインオン（SSO）|シングルサインオン>ticket", "SAML>ticket", "アイデンティティ連携>ticket", "IdP>ticket", "OAuth 2.0>lend", "OpenID Connect>lend", "PKCE>lend", "アクセストークン>lend", "リフレッシュトークン>lend", "JWT>lend", "IDaaS>lend", "身体的特徴>bio", "行動的特徴>bio", "本人拒否率（FRR）|FRR>bio", "他人受入率（FAR）|FAR>bio", "等価誤り率（EER）|EER>bio", "ライブネス検知>bio", "アクティブ検知>bio", "パッシブ検知>bio"
  ] },
  { code: '25-5', name: '情報資産運用に関する管理', terms: [
    "ビヘイビア法>malware", "ヒューリスティック法>malware", "動的解析>malware", "静的解析>malware", "EDR>malware", "3-2-1ルール>ransom", "WORM機能|WORM>ransom", "イミュータブルバックアップ>ransom", "カナリアファイル>ransom", "暗号化挙動検知|暗号化の動き>ransom", "バックアップ分離|切りはなし>ransom", "脆弱性情報の収集>vuln", "パッチ管理>vuln", "資産インベントリ>vuln", "ASM・EASM|ASM>vuln", "DLP>log", "Web分離（Webアイソレーション）|Web分離>log", "ログの保存期間|保存期間>log", "追記のみ>log", "時刻同期（NTP）|NTP>log", "ログの相関分析|相関分析>log", "SIEM>log", "NDR>log", "XDR>log", "SOAR>log", "アラートトリアージ>log", "MSS>log", "MDR>log", "データマスキング>db", "情報の削除>db", "シグネチャ型>detect", "アノマリ型>detect", "偽陽性（フォールスポジティブ）|偽陽性>detect", "偽陰性（フォールスネガティブ）|偽陰性>detect", "タイムスタンプ>sign"
  ] },
  { code: '25-6', name: '情報システムの適正利用の管理', terms: [
    "境界防御>zero", "ゼロトラスト>zero", "マイクロセグメンテーション>zero", "ZTNA>zero", "継続的な検証>zero", "CASB>zero", "SASE>zero", "CSPM>cloud", "CWPP>cloud", "パケットフィルタリング型|パケットフィルタリング>firewall", "ステートフルインスペクション型|ステートフル>firewall", "アプリケーションゲートウェイ型|アプリケーションゲートウェイ>firewall", "リバースプロキシ>firewall", "WAF>firewall", "UTM>firewall", "DMZ>firewall", "IDS>detect", "IPS>detect", "NIDS>detect", "HIDS>detect", "VPN>tunnel", "リバースプロキシ方式>tunnel", "ポートフォワーディング方式>tunnel", "L2フォワーディング方式>tunnel", "IPsec>tunnel", "ESP>tunnel", "AH>tunnel", "IKE>tunnel", "検疫ネットワーク>admit", "NAC>admit", "TNC>admit", "端末健全性検証|健全性>admit", "MACアドレスフィルタリング>admit", "DHCPスヌーピング>admit", "IEEE 802.1X>admit", "RADIUS>admit", "EAP>admit", "EAP-TLS>admit", "CDN>flood", "スクラビングセンター>flood", "Anycast|エニーキャスト>flood", "レート制限>flood", "Bot対策|ボット>flood", "CAPTCHA>flood", "ネットワークトラフィック分析|トラフィック分析>netops", "ネットワーク脆弱性検査>build", "TLS 1.2>tls", "TLS 1.3>tls", "暗号スイート>tls", "SSL・TLS 1.0・TLS 1.1|TLS 1.1>tls", "STARTTLS>tls", "SMTP over TLS>mail", "SMTP-AUTH>mail", "OP25B>mail", "SPF>mail", "DKIM>mail", "DMARC>mail", "DMARCポリシー（none・quarantine・reject）|quarantine>mail", "集約レポート>mail", "S/MIME>mail", "添付ファイルの無害化|無害化>mail", "QUIC>tcp", "DoH>dns", "DoT>dns", "PSK>wifi", "WPA3>wifi", "Personal>wifi", "Enterprise>wifi", "Enhanced Open>wifi"
  ] },
  { code: '25-7', name: '暗号技術', terms: [
    "共通鍵暗号方式|共通鍵暗号>shift", "暗号強度>shift", "ビットセキュリティ>shift", "危殆化>shift", "公開鍵暗号方式|公開鍵暗号>rsa", "RSA暗号|RSA>rsa", "ハイブリッド暗号>rsa", "楕円曲線暗号>rsa", "DSA>sign", "ECDSA>sign", "Diffie-Hellman鍵交換|Diffie-Hellman>dh", "ECDH>dh", "前方秘匿性（PFS）|前方秘匿性>dh", "鍵生成|生成>keys", "鍵の配送・保管・更新・廃棄|廃棄>keys", "HSM>keys", "鍵管理システム（KMS）|KMS>keys", "擬似乱数生成器（PRNG）|擬似乱数生成器>pad", "量子乱数生成器（QRNG）|量子乱数生成器>pad", "ストリーム暗号>pad", "KCipher-2>pad", "SHA-2（SHA-256）|SHA-256>hash", "SHA-3>hash", "原像計算困難性>hash", "第二原像発見困難性|第二原像>hash", "衝突発見困難性>hash", "MD5>hash", "SHA-1>hash", "ブロック暗号>aes", "AES>aes", "軽量暗号>aes", "暗号利用モード>mode", "CBC>mode", "CTR>mode", "認証付き暗号（AEAD）|AEAD>mode", "認証局（CA）|認証局>pki", "政府認証基盤（GPKI）|GPKI>pki", "CP/CPS>pki", "CA/Browser Forum>pki", "X.509>pki", "証明書パス検証>pki", "証明書失効リスト（CRL）|CRL>pki", "OCSP>pki", "コードサイニング証明書>pki", "ACME>pki", "CAA>pki", "秘密分散>compute", "準同型暗号>compute", "ゼロ知識証明>compute", "TEE>compute", "量子鍵配送（QKD）|量子鍵配送>quantum", "耐量子計算機暗号（PQC）|耐量子計算機暗号>quantum", "ML-KEM>quantum", "ML-DSA>quantum", "暗号アジリティ>quantum"
  ] },
  { code: '26-1', name: 'セキュア開発・実装', terms: [
    "ゼロトラストアーキテクチャ>zero", "SP 800-207>zero", "ポリシー決定ポイント（PDP）|PDP>zero", "ポリシー実施ポイント（PEP）|PEP>zero", "AI for Security>ai", "Security for AI>ai", "プロンプト分離|分けて>ai", "エージェントの権限分離|エージェント>ai", "RAG>ai", "AIのセキュリティ確保のための技術的対策に係るガイドライン|技術的対策に係るガイドライン>ai", "セキュアプログラミング>build", "安全なウェブサイトの作り方>build", "SAST>build", "DAST>build", "ファジング>build", "要塞化（ハードニング）|要塞化>build", "エスケープ処理|エスケープ>xss", "出力エンコーディング>xss", "CSP>xss", "SRI>xss", "プレースホルダ>inject", "CSRFトークン>csrf", "バッファオーバーフロー対策（DEP・ASLR）|ASLR>overflow", "ソルト>password", "ストレッチング>password", "Same Origin Policy>web", "CORS>web", "Secure属性>web", "HttpOnly属性>web", "SameSite属性>web", "HSTS>web", "シークレット管理>keys", "シークレットストア>keys", "依存ライブラリの更新管理|依存ライブラリ>supply", "署名付きコミット>supply", "成果物の署名検証|成果物>supply", "SLSA>supply", "クラウドのID・アクセス管理|IAM>cloud", "クラウドの設定不備|設定不備>cloud", "インスタンスメタデータサービス>cloud", "コンテナイメージの脆弱性管理|コンテナイメージ>cloud", "コンテナオーケストレーション>cloud", "ネットワークポリシー>cloud", "IaC>cloud", "IaCのセキュリティスキャン|スキャン>cloud", "セキュアエレメント>leak", "TPM>leak", "自己暗号化ドライブ（SED）|自己暗号化ドライブ>leak", "セキュアブート>leak", "耐タンパ性>leak", "IEC 62443>iot", "CSMS>iot", "ISASecure CSA認証|ISASecure>iot", "IEC 62443-4-2>iot", "JC-STAR>iot", "Purdueモデル>iot", "IT/OT境界|OT>iot", "一方向ゲートウェイ>iot", "ファームウェアのセキュアアップデート|セキュアアップデート>iot", "IT製品の調達におけるセキュリティ要件リスト|要件リスト>iot"
  ] },
  { code: '26-2', name: 'フォレンジック', terms: [
    "証拠保全>forensic", "揮発性データの収集順序|揮発性>forensic", "ディスクイメージ>forensic", "書込み防止>forensic", "ハッシュ値による同一性の証明|同一>forensic", "Chain of Custody>forensic", "タイムライン分析>forensic", "メモリフォレンジック>forensic", "サンドボックス>forensic", "パケットキャプチャ>forensic", "逆アセンブル>forensic", "アンパック>forensic", "パッカー>forensic", "難読化>forensic", "デバッガ検知（アンチデバッグ）|アンチデバッグ>forensic", "マルウェア対策ソフトの停止|対策ソフトを止め>forensic", "ハニーポット>detect", "ハニーネット>detect"
  ] },
  { code: '26-3', name: 'セキュリティ評価', terms: [
    "ソフトウェア構成分析（SCA）|SCA>supply", "SBOM>supply", "JVN>vuln", "CVSS>vuln", "CVE>vuln", "CWE>vuln", "SCAP>vuln", "KEV>vuln", "EPSS>vuln", "SSVC>vuln", "脆弱性報奨金制度（バグバウンティ）|バグバウンティ>vuln", "脆弱性診断>build", "ペネトレーションテスト>build", "コモンクライテリア（CC）|コモンクライテリア>judge", "ISO/IEC 15408>judge", "プロテクションプロファイル（PP）|プロテクションプロファイル>judge", "ISO/IEC 18045>judge", "共通評価方法（CEM）|CEM>judge", "評価保証レベル（EAL）|EAL>judge", "JISEC>judge", "JCMVP>judge", "FIPS 140>judge", "CRYPTREC暗号リスト>judge"
  ] },
  { code: '16-1', name: 'ネットワーク方式', terms: [
    "有線LAN|イーサネット>lan", "無線LAN>lan", "隠れ端末問題>lan", "さらし端末問題>lan", "SSID>lan", "センサーネットワーク>mobile", "NAT・NAPT|NAPT>packet", "オーバーレイネットワーク|オーバーレイ>tunnel", "TLD>dns"
  ] },
  { code: '16-2', name: 'データ通信と制御', terms: [
    "波長分割多重（WDM）|WDM>mobile", "OFDMA>mobile", "リンクアグリゲーション>lan", "L2スイッチ>lan", "L3スイッチ>lan", "CSMA/CA>lan", "ロードバランサー>netops", "VRRP>route"
  ] },
  { code: '16-3', name: '通信プロトコル', terms: [
    "ARP>lan", "IEEE 802.1Q>lan", "1000BASE-T>lan", "10GBASE-T>lan", "メッシュWi-Fi>lan", "DHCP>lan", "IP|IPアドレス>packet", "ICMP>packet", "ICMPv6>packet", "NDP>packet", "IPv4/IPv6トランスレーション|トランスレーション>packet", "デュアルスタック>packet", "IPoE>packet", "IGMP>route", "ルーティング>route", "エニーキャスト>route", "OSPF>route", "BGP>route", "MPLS>route", "TCP>tcp", "ポート番号>tcp", "ウィンドウ制御>tcp", "確認応答>tcp", "HTTP>web"
  ] },
  { code: '16-4', name: 'ネットワーク応用', terms: [
    "SMTP>mail", "POP3>mail", "IMAP4>mail", "cookie>web", "REST>web", "GraphQL>web", "広域Ethernet|広域イーサネット>route", "IP-VPN>route", "インターネットVPN>route", "マルチホーミング>route", "衛星通信サービス|衛星>mobile", "移動体通信事業者（MNO）|MNO>mobile", "LTE>mobile", "ネットワークスライシング>mobile", "IMEI>mobile", "SA方式・NSA方式|NSA>mobile", "LPWA>mobile", "LTE-M>mobile", "NB-IoT>mobile", "Wi-SUN>mobile", "LoRaWAN>mobile"
  ] },
  { code: '16-5', name: 'ネットワーク管理', terms: [
    "負荷分散>netops", "DNSラウンドロビン>netops", "syslog>netops", "パケットアナライザー>netops", "SNMP>netops", "管理情報ベース（MIB）|MIB>netops"
  ] },
  { code: '4-1', name: 'サービスマネジメント', terms: [
    "サービスレベル管理>service", "SLA>service", "SLI>service", "SLO>service", "供給者管理>service", "サービスカタログ>service", "サービスポートフォリオ>service", "継続的改善>service", "変更要求（RFC）|RFC>service", "緊急変更>service", "リリース及び展開管理|展開管理>service", "構成管理>service", "構成品目（CI）|構成品目>service", "構成ベースライン>service", "容量・能力管理|能力管理>service", "需要管理>service", "インシデント管理>service", "エスカレーション>service", "サービス要求管理>service", "問題管理>service", "既知の誤り>service", "根本原因>service", "サービス可用性>service", "サービス継続管理>service", "ビジネス・インパクト分析（BIA）|BIA>service", "MTBF>spare", "MTTR>spare"
  ] },
  { code: '12-2・12-3', name: '内部統制・監査', terms: [
    "内部統制の限界>audit", "内部統制報告制度（J-SOX）|J-SOX>audit", "統制環境>audit", "統制活動>audit", "モニタリング>audit", "システム監査>audit", "情報セキュリティ監査>audit", "統制自己評価（CSA）|統制自己評価>audit", "システム監査基準>audit", "システム管理基準>audit", "情報セキュリティ監査基準>audit", "情報セキュリティ管理基準>audit", "保証型監査>audit", "助言型監査>audit", "リスクアプローチ>audit", "予備調査>audit", "本調査>audit", "監査手続書>audit", "監査証拠>audit", "監査証跡>audit", "フォローアップ>audit"
  ] },
  { code: '17', name: 'データベース', terms: [
    "3層スキーマ>db", "関係モデル>db", "グラフ型のデータモデル|グラフ型>db", "ドキュメント指向データベース|ドキュメント指向>db", "E-R図>db", "カーディナリティ>db", "主キー>db", "外部キー>db", "サロゲートキー>db", "一意性制約>db", "参照制約>db", "検査制約>db", "正規化>db", "関係代数>db", "DDL>db", "DML>db", "排他制御>db", "2相ロッキングプロトコル|2相ロッキング>db", "デッドロック>db", "2相コミットメント|2相コミット>db", "ACID特性|ACID>db", "ジャーナルファイル（ログファイル）|ジャーナル>db", "チェックポイント>db", "ロールフォワード>db", "ロールバック>db", "レプリケーション>db", "水平分散>db", "垂直分散>db", "結果整合性>db", "シャーディング>db"
  ] },
  { code: '20', name: 'システムライフサイクルプロセス', terms: [
    "ソフトウェアライフサイクルプロセス（SLCP）|SLCP>sdlc", "機能要件>sdlc", "非機能要件>sdlc", "マイクロサービスアーキテクチャ|マイクロサービス>sdlc", "サービスメッシュ>sdlc", "サーキットブレーカー>sdlc", "サーバレスアーキテクチャ|サーバレス>sdlc", "品質特性モデル|品質特性>sdlc", "モジュール強度>sdlc", "モジュール結合度>sdlc", "コーディング標準>sdlc", "コードレビュー>sdlc", "コードインスペクション>sdlc", "ドライバ>sdlc", "スタブ>sdlc", "ホワイトボックステスト>sdlc", "ブラックボックステスト>sdlc", "トップダウンテスト>sdlc", "ボトムアップテスト>sdlc", "性能テスト>sdlc", "負荷テスト>sdlc", "受入れ基準|受入れ>sdlc", "AIOps>sdlc", "是正保守>sdlc", "予防保守>sdlc", "適応保守>sdlc", "完全化保守>sdlc", "FTA>spare", "FMEA>spare"
  ] },
  { code: '21', name: '開発・運用の方法論', terms: [
    "アジャイル開発|アジャイル>sdlc", "XP（エクストリームプログラミング）|エクストリームプログラミング>sdlc", "スクラム>sdlc", "リーンソフトウェア開発|リーン>sdlc", "TDD（テスト駆動開発）|テスト駆動開発>sdlc", "DevOps>sdlc", "SRE>sdlc", "エラーバジェット>sdlc", "CI（継続的インテグレーション）|継続的インテグレーション>sdlc", "CD（継続的デリバリー）|継続的デリバリー>sdlc", "カオスエンジニアリング>sdlc", "オブザーバビリティ>sdlc", "DevSecOps>sdlc", "レイヤードアーキテクチャ|レイヤード>sdlc", "クリーンアーキテクチャ>sdlc", "MVC>sdlc", "SOA>sdlc", "デザインパターン（GoF）|デザインパターン>sdlc", "SOLID>sdlc", "カプセル化>sdlc", "ポリモーフィズム>sdlc", "クラス図>sdlc", "アクティビティ図>sdlc", "ステートマシン図>sdlc", "ソースコード管理（SCM）|SCM>sdlc", "ステージング環境>sdlc", "統合開発環境（IDE）|IDE>sdlc", "レスポンシブWebデザイン|レスポンシブ>sdlc", "SPA>sdlc", "WebAssembly>sdlc", "PWA>sdlc", "オープンソースライセンス>supply", "GPL>supply", "免震装置>spare", "アレスタ（サージ防護）|アレスタ>spare", "消火設備|不活性ガス>spare", "UPS>spare", "自家発電設備|自家発電>spare"
  ] },
  { code: 'B', name: '科目Bの、組織と法令', terms: [
    "不正アクセス禁止法>law", "刑法（不正指令電磁的記録）|不正指令電磁的記録>law", "個人情報保護法>law", "不正競争防止法>law", "サイバーセキュリティ基本法>law", "電子署名法>law", "公益通報者保護制度|公益通報者保護>law", "委託先のセキュリティ|委託先>orgs", "脆弱性情報の共有>orgs"
  ] }
];
