/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — COLD CALL & DISGUISE OUTLINE BANK (coldcall-bank.js)
   56 Verified 7-Subject Outline Questions + Chalkboard Anti-Cheat Filter +
   Google Doc Disguise Prose + Fake-Typing Note Streams + Notes Verifier
   ========================================================================== */

(function () {
  'use strict';

  /* ========================================================================
     1. 56 VERIFIED 7-SUBJECT OUTLINE QUESTIONS
        Every question carries `subject` + `subtopic`.
        When the chalkboard shows e.g. { subject: 'Evidence', subtopic: 'Character & Impeachment' },
        pickQuestion() pulls from Evidence while strictly excluding 'Character & Impeachment'.
     ======================================================================== */
  const QUESTIONS = [
    /* ======================== TORTS (8) ======================== */
    {
      id: 'torts-1',
      subject: 'Torts',
      subtopic: 'Breach & Hand Formula',
      rule: 'Hand Formula (B < P × L)',
      q: 'Under the Hand Formula (negligence calculus), when has a defendant breached the duty of care?',
      choices: [
        'When the burden of taking a precaution (B) is less than the probability of harm (P) multiplied by the magnitude of loss (L)',
        'Whenever any foreseeable injury occurs regardless of precaution cost',
        'Only when the burden of precaution (B) exceeds the expected injury cost (P × L)',
        'Only when the defendant violates a criminal safety statute'
      ],
      answer: 0,
      explanation: 'Under B < P × L, a defendant breaches when an untaken precaution costs less than the probability multiplied by the magnitude of the harm.'
    },
    {
      id: 'torts-2',
      subject: 'Torts',
      subtopic: 'Res Ipsa Loquitur',
      rule: 'Res Ipsa Loquitur (Byrne v. Boadle)',
      q: 'What are the two core requirements to invoke res ipsa loquitur when there is no direct evidence of breach?',
      choices: [
        'The accident ordinarily would not happen without negligence, and it was likely caused by the defendant’s conduct (or instrumentality under their control)',
        'The defendant acted with specific intent and caused severe physical injury',
        'The plaintiff proves a statutory violation and exclusive government oversight',
        'The activity is ultrahazardous and the plaintiff assumed no secondary risk'
      ],
      answer: 0,
      explanation: 'Res ipsa loquitur ("the thing speaks for itself") permits an inference or presumption of breach when the event ordinarily implies negligence attributable to the defendant.'
    },
    {
      id: 'torts-3',
      subject: 'Torts',
      subtopic: 'Negligence Per Se',
      rule: 'Statutory Violation (Majority Rule)',
      q: 'In a majority jurisdiction, what is the effect of proving an unexcused violation of a safety statute designed to prevent the plaintiff’s type of harm?',
      choices: [
        'It establishes breach of the duty of care as a matter of law; the jury still decides causation and damages',
        'It automatically enters judgment for the plaintiff on all five negligence elements',
        'It serves only as weak circumstantial evidence that the jury may freely ignore on breach',
        'It converts the claim into strict products liability'
      ],
      answer: 0,
      explanation: 'Under the majority rule, negligence per se conclusively establishes breach as a matter of law while leaving causation and damages for the jury.'
    },
    {
      id: 'torts-4',
      subject: 'Torts',
      subtopic: 'Negligence Defenses',
      rule: 'Contributory vs. Comparative Fault',
      q: 'How does traditional contributory negligence (still kept in a small minority of jurisdictions) differ from comparative negligence?',
      choices: [
        'Under contributory negligence, even slight fault by the plaintiff completely bars recovery, whereas comparative negligence reduces damages by fault percentage',
        'Contributory negligence reduces damages proportionally, while comparative negligence bars recovery at 1% fault',
        'Contributory negligence applies only to intentional torts, whereas comparative fault applies only to contracts',
        'Both doctrines bar recovery whenever the defendant is more than 50% at fault'
      ],
      answer: 0,
      explanation: 'Traditional contributory negligence is a complete bar if the plaintiff’s own negligence contributed at all; comparative fault apportions damages by relative percentages.'
    },
    {
      id: 'torts-5',
      subject: 'Torts',
      subtopic: 'Strict Liability',
      rule: 'Prima Facie Strict Liability',
      q: 'In a prima facie case of strict liability, which negligence elements are replaced by an "absolute duty of safety"?',
      choices: [
        'Duty of due care and breach of the duty of care',
        'Actual causation and proximate causation',
        'Injury to person or physical property and damages',
        'Proximate causation and affirmative defenses'
      ],
      answer: 0,
      explanation: 'Strict liability replaces duty and breach with an absolute duty of safety (e.g., ultrahazardous activities, defective products, wild animals) while keeping causation and injury.'
    },
    {
      id: 'torts-6',
      subject: 'Torts',
      subtopic: 'Strict Liability',
      rule: 'Indiana Harbor Belt v. American Cyanamid',
      q: 'Why did the court reject strict liability for shipping acrylonitrile by rail in Indiana Harbor Belt R.R. v. American Cyanamid?',
      choices: [
        'Because ordinary negligence law could adequately induce due care and control accident risk without shifting the entire industry to strict liability',
        'Because toxic chemicals can never satisfy the actual causation element',
        'Because railroads are constitutionally immune from all tort claims',
        'Because the plaintiff failed to prove intent to cause a spill'
      ],
      answer: 0,
      explanation: 'The court applied the six-factor test and concluded negligence provided an adequate regime for accident control, making strict liability unnecessary.'
    },
    {
      id: 'torts-7',
      subject: 'Torts',
      subtopic: 'Assumption of Risk',
      rule: 'Primary vs. Secondary Assumption of Risk',
      q: 'When does secondary implied assumption of risk apply in a negligence suit?',
      choices: [
        'When the defendant already breached a duty of care, and the plaintiff knowingly and voluntarily encounters the risk created by that breach',
        'When the plaintiff signs a written release before an inherently risky sport begins',
        'When the defendant owes no duty at all because the risk is inherent to the activity',
        'When a bystander is struck by a falling barrel without warning'
      ],
      answer: 0,
      explanation: 'Primary assumption of risk negates duty for inherent activity risks; secondary applies when the plaintiff voluntarily encounters a risk created by the defendant’s breach.'
    },
    {
      id: 'torts-8',
      subject: 'Torts',
      subtopic: 'Actual Causation',
      rule: 'But-For Causation',
      q: 'What does the standard actual causation ("but-for") test require a negligence plaintiff to establish?',
      choices: [
        'That the injury would not have occurred but for the defendant’s breach of the duty of care',
        'That the harm was socially foreseeable to a reasonable bystander',
        'That the plaintiff suffered emotional distress even without physical injury',
        'That the defendant acted with reckless disregard for human life'
      ],
      answer: 0,
      explanation: 'Actual causation is a factual cause-and-effect link: but for the defendant’s breach, the plaintiff’s injury would not have happened.'
    },

    /* ======================== CONTRACTS (8) ======================== */
    {
      id: 'contracts-1',
      subject: 'Contracts',
      subtopic: 'Consideration',
      rule: 'Forbearance (Hamer v. Sidway)',
      q: 'Why was the nephew’s promise to refrain from drinking, smoking, and gambling valid consideration in Hamer v. Sidway?',
      choices: [
        'Because forbearance from exercising a legal right the nephew was otherwise free to enjoy is legally sufficient consideration',
        'Because avoiding tobacco and alcohol gave the uncle a direct financial profit',
        'Because family promises never require consideration under Restatement § 71',
        'Because moral obligation always substitutes for bargained-for exchange'
      ],
      answer: 0,
      explanation: 'Under Hamer v. Sidway, voluntarily giving up a lawful right in exchange for a promise constitutes valid consideration regardless of whether it benefits the promisee’s health.'
    },
    {
      id: 'contracts-2',
      subject: 'Contracts',
      subtopic: 'Consideration',
      rule: 'Sufficiency vs. Adequacy (Lucht’s Concrete)',
      q: 'Under the general rule of contract consideration, how do courts treat "sufficiency" versus "adequacy"?',
      choices: [
        'Consideration must be legally sufficient (a genuine bargained-for exchange), but courts generally do not inquire into the economic adequacy of its value',
        'Courts reject any contract unless both sides exchange items of equal fair market value',
        'Past moral obligations are always adequate if written down',
        'Token nominal consideration of one cent is automatically enforceable in all exchanges'
      ],
      answer: 0,
      explanation: 'Freedom of contract means courts require sufficient bargained-for consideration (excluding sham nominal tokens or unconscionable bargains), not equal economic value.'
    },
    {
      id: 'contracts-3',
      subject: 'Contracts',
      subtopic: 'Illusory Promises',
      rule: 'Implied Reasonable Efforts (Wood v. Lucy)',
      q: 'How did the court prevent the exclusive endorsement contract in Wood v. Lucy, Lady Duff-Gordon from failing as an illusory promise?',
      choices: [
        'By implying a binding promise to use reasonable efforts to market the endorsements and generate profits',
        'By holding that exclusive contracts do not require consideration',
        'By ruling that any contract with a satisfaction clause is void',
        'By enforcing the promise purely under moral consideration'
      ],
      answer: 0,
      explanation: 'Cardozo implied a duty of reasonable efforts from the business context, restricting discretion enough that breach could be proven.'
    },
    {
      id: 'contracts-4',
      subject: 'Contracts',
      subtopic: 'Promissory Estoppel',
      rule: 'Restatement § 90 (Hoffman v. Red Owl Stores)',
      q: 'In Hoffman v. Red Owl Stores, what key holding expanded the reach of promissory estoppel during pre-contract negotiations?',
      choices: [
        'A promise supporting promissory estoppel does not have to be as definite and complete as a formal offer that would ripen into a contract upon acceptance',
        'Promissory estoppel can never be used unless a signed Statute of Frauds writing exists',
        'Negotiation assurances are never actionable unless full consideration was paid up front',
        'Reliance damages are capped at nominal one-dollar awards'
      ],
      answer: 0,
      explanation: 'Hoffman held that § 90 can police unfair negotiation behavior and protect reasonable detrimental reliance even without a fully definite offer.'
    },
    {
      id: 'contracts-5',
      subject: 'Contracts',
      subtopic: 'Statute of Frauds',
      rule: 'Statute of Frauds Exceptions',
      q: 'Which of the following takes an oral contract for the sale of goods outside the UCC Statute of Frauds?',
      choices: [
        'The goods are specially manufactured for the buyer and not suitable for sale to others, or the goods have been paid for and accepted',
        'Both parties shook hands in front of one witness',
        'The price is less than $50,000 regardless of delivery',
        'One party mentally intended to sign a confirmation email later'
      ],
      answer: 0,
      explanation: 'UCC SOF exceptions include specially manufactured goods, goods paid for and accepted (to the extent of payment/acceptance), and judicial admissions.'
    },
    {
      id: 'contracts-6',
      subject: 'Contracts',
      subtopic: 'Parol Evidence Rule',
      rule: 'PER Scope & Exceptions',
      q: 'Which of the following is a recognized exception where extrinsic evidence IS admissible despite the Parol Evidence Rule?',
      choices: [
        'Evidence offered to prove a formation defense (such as fraud or mistake), an oral condition precedent, or to interpret ambiguous terms',
        'Prior oral negotiations offered solely to contradict an unambiguous price term in a completely integrated writing',
        'Self-serving testimony offered to add a conflicting warranty to a final merged contract',
        'Pre-contractual drafts offered to override a clear delivery date without ambiguity'
      ],
      answer: 0,
      explanation: 'The PER protects integrated writings from contradictory prior/contemporaneous terms, but does not bar evidence of formation defenses, oral conditions precedent, or interpretation.'
    },
    {
      id: 'contracts-7',
      subject: 'Contracts',
      subtopic: 'Unconscionability',
      rule: 'Procedural & Substantive Unconscionability',
      q: 'What distinguishes procedural unconscionability from substantive unconscionability?',
      choices: [
        'Procedural focuses on absence of meaningful choice or gross bargaining inequality during formation; substantive focuses on terms that shock the conscience',
        'Procedural applies only to land sales; substantive applies only to oral agreements',
        'Procedural examines post-breach damages; substantive examines whether a writing was signed',
        'Substantive focuses on fine print; procedural focuses solely on market price'
      ],
      answer: 0,
      explanation: 'Procedural unconscionability looks at unfairness in the bargaining process (adhesion, fine print, deception); substantive looks at overly oppressive terms.'
    },
    {
      id: 'contracts-8',
      subject: 'Contracts',
      subtopic: 'Mistake',
      rule: 'Unilateral vs. Mutual Mistake',
      q: 'Beyond a basic assumption with a material effect on the exchange, what extra element is generally required for a unilateral mistake to make a contract voidable?',
      choices: [
        'Either the non-mistaken party knew of, should have known of, or caused the mistake, OR enforcement would be a grossly unfair bargain',
        'The mistaken party must have assumed the risk of error under the contract',
        'Both parties must share the identical misapprehension at closing',
        'The mistake must concern future market value rather than existing facts'
      ],
      answer: 0,
      explanation: 'Unilateral mistake requires showing either fault/knowledge by the non-mistaken party or that enforcing the deal would be unconscionably/grossly unfair.'
    },

    /* ======================== CIVIL PROCEDURE (8) ======================== */
    {
      id: 'civpro-1',
      subject: 'Civil Procedure',
      subtopic: 'Subject Matter Jurisdiction',
      rule: 'Well-Pleaded Complaint Rule (Mottley)',
      q: 'Under Louisville & Nashville R.R. v. Mottley, when does federal question jurisdiction exist under 28 U.S.C. § 1331?',
      choices: [
        'Only when the federal issue appears on the face of the plaintiff’s well-pleaded complaint, not merely in an anticipated federal defense',
        'Whenever the defendant raises a federal constitutional defense in the answer',
        'Whenever the parties are citizens of different states and damages exceed $75,000',
        'Whenever a federal statute is mentioned anywhere during discovery'
      ],
      answer: 0,
      explanation: 'Mottley established that an anticipated federal defense cannot create federal question jurisdiction—the federal claim must appear in the plaintiff’s own cause of action.'
    },
    {
      id: 'civpro-2',
      subject: 'Civil Procedure',
      subtopic: 'Subject Matter Jurisdiction',
      rule: 'Grable Test (Embedded Federal Issue)',
      q: 'Under Grable & Sons v. Darue Engineering, a state-law claim may be federalized into § 1331 jurisdiction if:',
      choices: [
        'It necessarily raises an actually disputed and substantial federal issue, and federal jurisdiction will not upset the congressionally approved federal-state balance',
        'Both parties stipulate in writing to litigate in federal district court',
        'The state-law claim involves more than $75,000 and an out-of-state corporation',
        'A federal officer appears as a fact witness at trial'
      ],
      answer: 0,
      explanation: 'Grable allows federal question jurisdiction over a narrow class of state-law claims raising a necessarily raised, actually disputed, substantial federal issue without disrupting federal-state balance.'
    },
    {
      id: 'civpro-3',
      subject: 'Civil Procedure',
      subtopic: 'Diversity Jurisdiction',
      rule: '28 U.S.C. § 1332 Complete Diversity',
      q: 'In which scenario does a federal court LACK complete diversity under 28 U.S.C. § 1332 (assuming over $75,000 in controversy)?',
      choices: [
        'California plaintiff and Arizona plaintiff sue a New Jersey defendant and an Arizona defendant',
        'Two California plaintiffs and an Arizona plaintiff sue a single New Jersey defendant',
        'A Texas citizen sues a New Mexico citizen',
        'A Washington citizen sues a Canadian citizen residing in Vancouver, B.C.'
      ],
      answer: 0,
      explanation: 'Complete diversity fails whenever any plaintiff shares state citizenship with any defendant (here, Arizona appears on both sides).'
    },
    {
      id: 'civpro-4',
      subject: 'Civil Procedure',
      subtopic: 'Supplemental Jurisdiction',
      rule: '28 U.S.C. § 1367(c) Discretion',
      q: 'Under 28 U.S.C. § 1367(c) (as applied in Szendrey-Ramos), when may a federal court decline supplemental jurisdiction over a related state-law claim?',
      choices: [
        'When the state claim raises a novel or complex state-law issue, substantially predominates over federal claims, or all original-jurisdiction claims have been dismissed',
        'Whenever the state claim arises from the same transaction or occurrence as the federal claim',
        'Only when the defendant refuses to consent to venue',
        'Never—supplemental jurisdiction is strictly mandatory once common nucleus is met'
      ],
      answer: 0,
      explanation: '§ 1367(c) grants discretion to decline supplemental jurisdiction for novel/complex state law, predominance, dismissal of anchor claims, or compelling reasons.'
    },
    {
      id: 'civpro-5',
      subject: 'Civil Procedure',
      subtopic: 'Venue & Transfer',
      rule: 'Federal Venue (28 U.S.C. § 1391)',
      q: 'Under 28 U.S.C. § 1391, where is federal venue proper when defendants reside in different states?',
      choices: [
        'In a judicial district where a substantial part of the events or omissions giving rise to the claim occurred (or fallback district with PJ if none exists)',
        'In any district where the plaintiff resides',
        'In any district where at least one of the defendants resides',
        'Only in the district where the largest corporate defendant is incorporated'
      ],
      answer: 0,
      explanation: 'Residency venue under § 1391(b)(1) applies only if ALL defendants reside in the same state; otherwise venue must rely on substantial events (§ 1391(b)(2)) or fallback PJ (§ 1391(b)(3)).'
    },
    {
      id: 'civpro-6',
      subject: 'Civil Procedure',
      subtopic: 'Rule 12 Motions',
      rule: 'Waiver & Timing Under FRCP 12',
      q: 'Which Rule 12(b) defense can NEVER be waived by the parties and may be raised at any time—even on appeal?',
      choices: [
        'Rule 12(b)(1) — Lack of subject-matter jurisdiction',
        'Rule 12(b)(2) — Lack of personal jurisdiction',
        'Rule 12(b)(3) — Improper venue',
        'Rule 12(b)(5) — Insufficient service of process'
      ],
      answer: 0,
      explanation: 'Rules 12(b)(2)–(5) are waived if omitted from a pre-answer motion or answer; Rule 12(b)(1) (SMJ) belongs to the court and can be raised at any time.'
    },
    {
      id: 'civpro-7',
      subject: 'Civil Procedure',
      subtopic: 'Counterclaims',
      rule: 'FRCP 13 Compulsory Counterclaims',
      q: 'What happens if a defendant fails to assert a compulsory counterclaim (arising out of the same transaction or occurrence) in the original lawsuit?',
      choices: [
        'It is "use it or lose it"—the defendant is barred from bringing that claim in a later separate lawsuit',
        'The defendant may freely file it in state court later without preclusion',
        'The plaintiff’s complaint is automatically dismissed with prejudice',
        'The court must transfer venue under § 1404(a)'
      ],
      answer: 0,
      explanation: 'Rule 13(a) compulsory counterclaims must be pleaded in the existing action or they are waived/precluded in subsequent litigation.'
    },
    {
      id: 'civpro-8',
      subject: 'Civil Procedure',
      subtopic: 'Claim Preclusion',
      rule: 'Res Judicata & Privity',
      q: 'Which statement accurately describes the "same parties / privity" requirement for claim preclusion?',
      choices: [
        'Claim preclusion binds the same parties or those in legal privity representing the same interest, and spouses are not automatically in privity',
        'Any witness who testified in Suit 1 is automatically precluded from suing in Suit 2',
        'Claim preclusion applies even if Suit 1 was dismissed solely for lack of venue',
        'Spouses and coworkers are always legally treated as the exact same party'
      ],
      answer: 0,
      explanation: 'Claim preclusion requires a valid final judgment on the merits, the same transaction/occurrence, and the same parties or privies (marital status alone does not create automatic privity).'
    },

    /* ======================== CRIMINAL LAW (8) ======================== */
    {
      id: 'crim-1',
      subject: 'Criminal Law',
      subtopic: 'Actus Reus',
      rule: 'Voluntary Act & Omission Liability',
      q: 'When can a defendant’s failure to act (an omission) satisfy the criminal actus reus requirement?',
      choices: [
        'Only when the defendant had a recognized legal duty to act (such as by statute, contract, special relationship, or creating the peril)',
        'Whenever a bystander witnesses an emergency and could easily call for help',
        'Whenever the defendant harbors a guilty mental state (mens rea) alone',
        'Never—criminal liability always requires an affirmative physical movement'
      ],
      answer: 0,
      explanation: 'Criminal law punishes voluntary acts; an omission creates liability only when backed by an affirmative legal duty to act.'
    },
    {
      id: 'crim-2',
      subject: 'Criminal Law',
      subtopic: 'Attempt',
      rule: 'Mens Rea for Attempted Murder',
      q: 'Defendant shoots recklessly toward a crowded room intending only to cause serious bodily injury, and the victim survives. Can Defendant be convicted of attempted murder?',
      choices: [
        'No—attempted murder requires specific intent to kill, even though recklessness or intent to cause serious bodily harm can suffice for completed murder',
        'Yes—any mental state sufficient for completed murder automatically suffices for attempted murder',
        'Yes—attempt is a strict liability offense once a substantial step is taken',
        'No—attempt requires the victim to die from the gunshot'
      ],
      answer: 0,
      explanation: 'While completed murder can rest on intent to cause serious bodily injury or depraved-heart recklessness, attempted murder requires purpose/intent to cause death.'
    },
    {
      id: 'crim-3',
      subject: 'Criminal Law',
      subtopic: 'Impossibility',
      rule: 'Legal vs. Factual Impossibility',
      q: 'Defendant shoots at a victim believing the victim is asleep, not realizing the victim died an hour earlier. How do common law and the MPC treat this impossibility claim on an attempt charge?',
      choices: [
        'It is factual impossibility, which is NOT a defense under either the common law or the MPC',
        'It is factual impossibility, which completely acquits the defendant under the MPC',
        'It is legal impossibility because murder is not a crime',
        'It bars prosecution unless a co-conspirator committed an overt act'
      ],
      answer: 0,
      explanation: 'Factual impossibility (unknown facts preventing completion of the crime) is not a defense under common law or the MPC; only true legal impossibility is a defense.'
    },
    {
      id: 'crim-4',
      subject: 'Criminal Law',
      subtopic: 'Conspiracy',
      rule: 'Conspiracy Elements & MPC Overt Act',
      q: 'What does the Model Penal Code require for a conspiracy conviction beyond an agreement and intent to commit the object crime?',
      choices: [
        'An overt act in furtherance of the conspiracy (for non-first/second-degree felonies), which need not reach the level of an attempt',
        'Completion of the target substantive offense',
        'Proof that at least two conspirators actually held genuine bilateral criminal intent',
        'That the target crime be one that by definition requires two participants'
      ],
      answer: 0,
      explanation: 'Most modern statutes and the MPC require an overt act (even a minor preparatory step like renting a car) by a conspirator to move beyond pure thought crimes.'
    },
    {
      id: 'crim-5',
      subject: 'Criminal Law',
      subtopic: 'Conspiracy',
      rule: 'Wharton’s Rule',
      q: 'What does Wharton’s Rule generally prohibit?',
      choices: [
        'Convicting two defendants of conspiracy to commit a crime that by its very definition requires two participants acting together (e.g., bigamy or dueling)',
        'Convicting a defendant of both robbery and felony murder',
        'Holding a co-conspirator liable for foreseeable crimes in furtherance of the conspiracy',
        'Charging a defendant with attempt after an overt act is proven'
      ],
      answer: 0,
      explanation: 'Wharton’s Rule bars a separate conspiracy charge where the target offense inherently requires concerted action by two people and no extra third party joins.'
    },
    {
      id: 'crim-6',
      subject: 'Criminal Law',
      subtopic: 'Accomplice Liability',
      rule: 'Derivative Complicity & Mere Presence',
      q: 'Which statement accurately captures accomplice liability (complicity)?',
      choices: [
        'It requires intent to assist plus actual assistance (mere presence is insufficient), and liability is derivative—making the accomplice guilty of the substantive crime itself',
        'Complicity is a completely separate misdemeanor unrelated to the principal’s crime',
        'A victim of the offense is automatically prosecuted as an accomplice under the MPC',
        'The prosecution must prove the principal would NOT have succeeded without the accomplice’s help'
      ],
      answer: 0,
      explanation: 'Accomplice liability requires purposeful assistance (not passive presence), does not require but-for causation of the principal’s success, and holds the accomplice liable for the substantive offense.'
    },
    {
      id: 'crim-7',
      subject: 'Criminal Law',
      subtopic: 'Self-Defense',
      rule: 'Deadly Force & Wanrow Reasonableness',
      q: 'Under standard self-defense doctrine, when is a defendant justified in using deadly physical force?',
      choices: [
        'When the defendant is not the initial aggressor and reasonably believes deadly force is necessary to defend against imminent unlawful deadly force (or enumerated forcible felony)',
        'Whenever any unlawful non-deadly touching occurs',
        'Whenever the defendant holds a purely idiosyncratic or biased fear unrelated to objective facts',
        'Only after the defendant has already suffered a life-threatening wound'
      ],
      answer: 0,
      explanation: 'Deadly force must be proportionate to an imminent threat of unlawful deadly force (or specified violent felonies) evaluated through the defendant’s circumstances without idiosyncratic bias.'
    },
    {
      id: 'crim-8',
      subject: 'Criminal Law',
      subtopic: 'Necessity Defense',
      rule: 'Choice of Evils (Necessity)',
      q: 'Which core requirement must a defendant establish to invoke the common-law necessity defense?',
      choices: [
        'The defendant faced an imminent threat with no effective legal alternative, chose the objectively lesser evil, and was not at fault for creating the peril',
        'Another human threatened the defendant at gunpoint to commit the crime',
        'The defendant subjectively disagreed with the legislature’s policy choice',
        'The harm caused by breaking the law was greater than the harm avoided'
      ],
      answer: 0,
      explanation: 'Necessity ("choice of evils") justifies breaking the law only when the harm avoided outweighs the harm caused, there is no legal alternative, and the actor is not at fault.'
    },

    /* ======================== PROPERTY (8) ======================== */
    {
      id: 'prop-1',
      subject: 'Property',
      subtopic: 'Concurrent Estates',
      rule: 'Joint Tenancy — The Four Unities',
      q: 'What are the four common-law unities required to create a Joint Tenancy with a right of survivorship?',
      choices: [
        'Time, Title, Interest, and Possession',
        'Intent, Notice, Horizontal Privity, and Vertical Privity',
        'Continuous, Open, Actual, and Hostile',
        'Delivery, Acceptance, Recording, and Consideration'
      ],
      answer: 0,
      explanation: 'A joint tenancy requires all co-owners to take equal, undivided shares at the same Time, through the same Title (instrument), with identical Interest, and equal right of Possession.'
    },
    {
      id: 'prop-2',
      subject: 'Property',
      subtopic: 'Concurrent Estates',
      rule: 'Severance & Tenancy by the Entirety',
      q: 'How does Tenancy by the Entirety differ from a standard Joint Tenancy?',
      choices: [
        'It is available only to married spouses, neither spouse can unilaterally sever or encumber it, and it is terminated by divorce rather than unilateral partition',
        'It carries no right of survivorship upon the death of one spouse',
        'Either spouse can freely convey their half to a third party to create a tenancy in common',
        'It allows unequal fractional ownership shares such as 70% / 30%'
      ],
      answer: 0,
      explanation: 'Tenancy by the Entirety treats married spouses as one legal unit with survivorship rights and blocks unilateral severance or partition.'
    },
    {
      id: 'prop-3',
      subject: 'Property',
      subtopic: 'Estates & Future Interests',
      rule: 'Fee Simple Subject to Executory Limitation',
      q: 'O conveys Blackacre "to A, but if the property is ever not used as a church, then to C." What future interest does C hold?',
      choices: [
        'A shifting executory interest',
        'A possibility of reverter',
        'A right of re-entry (power of termination)',
        'A reversion in fee simple'
      ],
      answer: 0,
      explanation: 'Because the condition automatically cuts short A’s fee simple and transfers title to a third party (C) rather than back to grantor O, C holds a shifting executory interest.'
    },
    {
      id: 'prop-4',
      subject: 'Property',
      subtopic: 'Deeds & Delivery',
      rule: 'Effective Delivery (Rosengrant v. Rosengrant)',
      q: 'Why did the deed transfer fail in Rosengrant v. Rosengrant when an aunt and uncle handed their nephew a deed at the bank with instructions to record it only after their deaths?',
      choices: [
        'There was no valid delivery because the grantors lacked present intent to immediately transfer title during their lifetimes',
        'Deeds can never be handed to family members inside a bank',
        'The nephew failed to pay fair market value for the farm',
        'The deed failed to include the four unities of joint tenancy'
      ],
      answer: 0,
      explanation: 'Valid deed delivery requires present intent to transfer an immediate property interest; retaining control until death is an invalid attempted testamentary transfer.'
    },
    {
      id: 'prop-5',
      subject: 'Property',
      subtopic: 'Recording Acts',
      rule: 'Race vs. Notice vs. Race-Notice Statutes',
      q: 'Under a Race-Notice recording statute, what must a subsequent purchaser for value prove to prevail over an earlier unrecorded deed?',
      choices: [
        'That the subsequent purchaser BOTH lacked notice of the prior interest at purchase AND recorded first',
        'Only that the subsequent purchaser recorded first, even with actual knowledge of the earlier deed',
        'Only that the subsequent purchaser lacked notice, without any requirement to record first',
        'That the subsequent purchaser acquired the property by gift or intestacy'
      ],
      answer: 0,
      explanation: 'Race-Notice requires both lack of notice (bona fide purchaser for value) AND winning the race to record; donees/heirs are not protected by recording acts.'
    },
    {
      id: 'prop-6',
      subject: 'Property',
      subtopic: 'Recording Acts',
      rule: 'Inquiry Notice',
      q: 'Buyer inspects land before closing and sees a well-worn gravel driveway leading across the lot to a neighbor’s gate, but never asks about it. What type of notice does Buyer have?',
      choices: [
        'Inquiry notice—visible suspicious circumstances that would lead a reasonable person to investigate and discover the prior easement',
        'Record (constructive) notice from the grantor-grantee index alone',
        'Actual notice only if the neighbor mails a certified letter',
        'No notice at all because the easement was unrecorded'
      ],
      answer: 0,
      explanation: 'Inquiry notice charges a buyer with knowledge of facts that a reasonable inspection and follow-up investigation of visible circumstances would have uncovered.'
    },
    {
      id: 'prop-7',
      subject: 'Property',
      subtopic: 'Servitudes & Covenants',
      rule: 'Real Covenants vs. Equitable Servitudes',
      q: 'Which requirement is needed for the burden of a Real Covenant (damages) to run with the land, but is NOT required to enforce an Equitable Servitude (injunction)?',
      choices: [
        'Horizontal privity and strict vertical privity',
        'Intent that the restriction bind successors',
        'That the covenant touch and concern the land',
        'Notice to the burdened successor'
      ],
      answer: 0,
      explanation: 'Equitable servitudes (enforced by injunction) drop the strict horizontal and vertical privity requirements of real covenants and focus on intent, touch & concern, and notice.'
    },
    {
      id: 'prop-8',
      subject: 'Property',
      subtopic: 'Easements',
      rule: 'Termination of Easements',
      q: 'What happens to an appurtenant easement when the owner of the dominant estate purchases full fee title to the servient estate?',
      choices: [
        'The easement terminates automatically through merger because you cannot hold an easement over your own land',
        'The easement converts into a real covenant running with the land',
        'The easement remains permanently active unless abandoned for 20 years',
        'The easement splits into a tenancy by the entirety'
      ],
      answer: 0,
      explanation: 'Under the doctrine of merger, uniting title to both the dominant and servient estates in a single owner extinguishes the easement.'
    },

    /* ======================== CONSTITUTIONAL LAW (8) ======================== */
    {
      id: 'conlaw-1',
      subject: 'Constitutional Law',
      subtopic: 'Standing & Justiciability',
      rule: 'Article III Standing (Clapper v. Amnesty Int’l)',
      q: 'Why did the plaintiffs lack Article III standing to challenge FISA surveillance in Clapper v. Amnesty International?',
      choices: [
        'Their alleged risk of future surveillance was too speculative rather than "certainly impending," and spending money out of fear cannot manufacture standing',
        'Article III standing only applies in state courts, not federal courts',
        'Lawyers and journalists are barred from asserting First Amendment injuries',
        'Congress overrode Article III injury-in-fact requirements by statute'
      ],
      answer: 0,
      explanation: 'Article III requires a concrete, particularized, actual or certainly impending injury; plaintiffs cannot manufacture standing by incurring self-inflicted costs over hypothetical harm.'
    },
    {
      id: 'conlaw-2',
      subject: 'Constitutional Law',
      subtopic: 'Standing & Justiciability',
      rule: 'Article III vs. Prudential Standing',
      q: 'What is a crucial difference between Article III standing limits and prudential standing limits (like generalized grievances or third-party standing)?',
      choices: [
        'Congress can override prudential standing limits by statute, but Congress CANNOT eliminate the constitutional Article III baseline',
        'Prudential standing is mandated by the Tenth Amendment, while Article III is optional',
        'Only prudential standing requires injury in fact, causation, and redressability',
        'Federal courts can never hear third-party standing cases under any exception'
      ],
      answer: 0,
      explanation: 'Prudential standing rules are judicially self-imposed and may be overridden by Congress, whereas Article III’s Case-or-Controversy floor is constitutionally fixed.'
    },
    {
      id: 'conlaw-3',
      subject: 'Constitutional Law',
      subtopic: 'Ripeness & Mootness',
      rule: 'Timing Doctrines (Poe v. Ullman)',
      q: 'How do the justiciability doctrines of ripeness and mootness divide timing challenges in federal court?',
      choices: [
        'A case is unripe when brought too soon (premature/speculative before concrete harm), and moot when brought or resolved too late after changed circumstances erase the plaintiff’s stake',
        'Ripeness applies only to criminal appeals; mootness applies only to legislative standing',
        'A case is moot when brought too early, and unripe when the defendant voluntarily settles',
        'Both doctrines require the Supreme Court to issue an advisory opinion first'
      ],
      answer: 0,
      explanation: 'Ripeness prevents premature adjudication of abstract disputes (Poe v. Ullman); mootness bars review once a live controversy ceases to exist.'
    },
    {
      id: 'conlaw-4',
      subject: 'Constitutional Law',
      subtopic: 'Political Question Doctrine',
      rule: 'Baker v. Carr Framework',
      q: 'Under Baker v. Carr, which factor strongly points toward a non-justiciable political question?',
      choices: [
        'A textually demonstrable constitutional commitment of the issue to a coordinate political branch, or a lack of judicially discoverable and manageable standards',
        'The lawsuit attracts media coverage or involves elected politicians',
        'A state statute conflicts with the federal Constitution',
        'The plaintiff seeks an injunction rather than money damages'
      ],
      answer: 0,
      explanation: 'Baker v. Carr distinguishes political cases (justiciable) from true political questions committed to another branch or lacking judicially manageable standards.'
    },
    {
      id: 'conlaw-5',
      subject: 'Constitutional Law',
      subtopic: 'Separation of Powers',
      rule: 'Youngstown Sheet & Tube v. Sawyer',
      q: 'In Justice Jackson’s famous Youngstown framework, where does presidential power sit at its "lowest ebb"?',
      choices: [
        'When the President takes measures incompatible with the expressed or implied will of Congress, leaving only exclusive constitutional executive powers',
        'When the President acts pursuant to express congressional authorization',
        'When Congress is completely silent in the "zone of twilight"',
        'Whenever the President invokes the Take Care Clause as an independent lawmaking power'
      ],
      answer: 0,
      explanation: 'Under Youngstown, presidential authority peaks with congressional authorization, enters the twilight zone in silence, and drops to its lowest ebb when contradicting Congress (and the Take Care Clause is a duty, not a grant of legislative power).'
    },
    {
      id: 'conlaw-6',
      subject: 'Constitutional Law',
      subtopic: 'Implied Federalism',
      rule: 'Anti-Commandeering (Printz v. United States)',
      q: 'What constitutional principle did the Supreme Court establish in Printz v. United States when Congress ordered local sheriffs to run federal handgun background checks?',
      choices: [
        'Under the Tenth Amendment anti-commandeering doctrine, Congress cannot compel state executive officers to administer or enforce a federal regulatory program',
        'Congress may commandeer local police officers whenever interstate commerce is involved',
        'State courts are barred from ever hearing federal statutory claims',
        'The President may seize state agencies during emergencies without legislation'
      ],
      answer: 0,
      explanation: 'Printz held that the federal government cannot commandeer state executive officials to execute federal law.'
    },
    {
      id: 'conlaw-7',
      subject: 'Constitutional Law',
      subtopic: 'Tax & Spending Power',
      rule: 'Conditional Spending (Dole vs. Sebelius)',
      q: 'Why was conditioning 5% of federal highway funds on a 21 drinking age upheld in South Dakota v. Dole, while threatening to strip existing Medicaid funding was struck down in NFIB v. Sebelius?',
      choices: [
        'A 5% highway cut was mild permissible inducement, whereas threatening a massive share of existing state budgets crossed the line into unconstitutional coercion',
        'Congress has zero power to attach any conditions to federal spending grants',
        'Medicaid funding is governed solely by the Dormant Commerce Clause',
        'The Dole condition was ambiguous while Sebelius was completely clear'
      ],
      answer: 0,
      explanation: 'Under Dole and Sebelius, conditional spending may encourage state policy choices, but cannot become a "gun to the head" that coerces states and removes genuine choice.'
    },
    {
      id: 'conlaw-8',
      subject: 'Constitutional Law',
      subtopic: 'Executive Privilege',
      rule: 'United States v. Nixon',
      q: 'How did the Supreme Court treat the President’s claim of executive privilege over subpoenaed Oval Office tapes in United States v. Nixon?',
      choices: [
        'Executive privilege is recognized for candid advice, but it is qualified—not absolute—and must yield to a specific demonstrated need for evidence in a criminal trial',
        'Executive privilege is absolute in all domestic criminal proceedings',
        'The Constitution recognizes no executive confidentiality privilege of any kind',
        'Executive privilege disputes are non-justiciable political questions'
      ],
      answer: 0,
      explanation: 'U.S. v. Nixon held that generalized claims of presidential confidentiality cannot override the fundamental demands of due process in a criminal trial.'
    },

    /* ======================== EVIDENCE (8) ======================== */
    {
      id: 'evid-1',
      subject: 'Evidence',
      subtopic: 'Hearsay Definition',
      rule: 'FRE 801(c) Non-Hearsay Purposes',
      q: 'Under FRE 801(c), why is an out-of-court statement NOT hearsay when offered solely to prove its effect on the listener (e.g., notice of danger)?',
      choices: [
        'Because the proponent only cares that the statement was made and heard—not the truth of the matter asserted inside it',
        'Because any statement made outside of court is admissible if the witness testifies later',
        'Because notice statements fall under Rule 804(b)(2) dying declarations',
        'Because statements about danger are always exempt as opposing party admissions'
      ],
      answer: 0,
      explanation: 'FRE 801(c) defines hearsay as an out-of-court statement offered to prove the truth of the matter asserted; offering it for another relevant purpose like notice is non-hearsay.'
    },
    {
      id: 'evid-2',
      subject: 'Evidence',
      subtopic: 'Hearsay Exemptions',
      rule: 'FRE 801(d)(2)(D) Agent/Employee Statement',
      q: 'For an employee’s out-of-court statement to be admissible against an employer under FRE 801(d)(2)(D), what must be shown?',
      choices: [
        'It was made by the party’s agent/employee on a matter within the scope of that relationship while the relationship existed (with independent evidence of the relationship)',
        'The employee was explicitly authorized by the CEO to speak to the press',
        'The employee is now unavailable to testify at trial',
        'The statement was made under stress of excitement from a startling event'
      ],
      answer: 0,
      explanation: 'Rule 801(d)(2)(D) requires an existing employment/agency relationship (evidenced beyond the statement alone) and a statement within the scope of the employee’s duties.'
    },
    {
      id: 'evid-3',
      subject: 'Evidence',
      subtopic: 'Hearsay Exceptions (803)',
      rule: 'FRE 803(1) Present Sense Impression',
      q: 'Which requirement strictly limits the Present Sense Impression hearsay exception under FRE 803(1)?',
      choices: [
        'The statement must describe or explain an event—not evaluate or analyze it—and be made simultaneously with or immediately after perceiving the event',
        'The declarant must be legally unavailable to testify at trial',
        'The event must be terrifying enough to still reflective capacity for 30 minutes',
        'The statement must expose the speaker to criminal liability'
      ],
      answer: 0,
      explanation: 'FRE 803(1) relies on substantial contemporaneity (simultaneous or immediately after) and covers descriptions of the event rather than retrospective analysis.'
    },
    {
      id: 'evid-4',
      subject: 'Evidence',
      subtopic: 'Hearsay Exceptions (803)',
      rule: 'FRE 803(2) Excited Utterance',
      q: 'What is required to admit a hearsay statement as an Excited Utterance under FRE 803(2)?',
      choices: [
        'The statement must relate to a startling event or condition and be made while the declarant is still under the stress of excitement caused by it (unavailability is NOT required)',
        'The declarant must die before trial after expressing a hopeless expectation of death',
        'The statement must be spoken within exactly 10 seconds of the event',
        'The declarant must be unavailable under Rule 804(a)'
      ],
      answer: 0,
      explanation: 'FRE 803(2) applies regardless of availability so long as the statement relates to a startling event while the declarant remains under its stress of excitement.'
    },
    {
      id: 'evid-5',
      subject: 'Evidence',
      subtopic: 'Hearsay Exceptions (803)',
      rule: 'FRE 803(6) Business Records & Outsiders',
      q: 'A customer walks into a retail store and complains to a clerk, who logs the customer’s quote into an incident report. Why is the customer’s quote NOT automatically covered by FRE 803(6)?',
      choices: [
        'Because the business-record reliability rationale covers insiders with a business duty to report accurately—an outsider’s statement inside the record needs its own hearsay exception under Rule 805',
        'Because retail stores do not qualify as businesses under Rule 803(6)',
        'Because business records can never contain opinions or verbal reports',
        'Because only government agencies can authenticate records under Rule 803(6)'
      ],
      answer: 0,
      explanation: 'Outsiders have no business duty to report accurately; their statements inside a business record constitute double hearsay (FRE 805) and must be redacted unless independently admissible.'
    },
    {
      id: 'evid-6',
      subject: 'Evidence',
      subtopic: 'Hearsay Exceptions (804)',
      rule: 'FRE 804(b)(3) Statement Against Interest',
      q: 'When a statement against penal interest is offered in a criminal case under FRE 804(b)(3), what extra requirement applies beyond unavailability and being objectively against interest?',
      choices: [
        'Corroborating circumstances must clearly indicate the statement’s trustworthiness',
        'The statement must have been notarized before trial',
        'The declarant must have believed death was immediately imminent',
        'The statement must shift primary blame onto a co-defendant'
      ],
      answer: 0,
      explanation: 'Rule 804(b)(3) requires unavailability, an objectively disserving statement at the time made (not blame-shifting), and—in criminal cases—clear corroborating circumstances of trustworthiness.'
    },
    {
      id: 'evid-7',
      subject: 'Evidence',
      subtopic: 'Expert Witnesses',
      rule: 'FRE 702 & Daubert Reliability',
      q: 'Under FRE 702 and Daubert, what gatekeeping role does the trial judge perform for expert testimony?',
      choices: [
        'Ensuring the expert is qualified, the testimony rests on sufficient facts and reliable principles/methods (testing, peer review, error rate, standards, acceptance), and reliably applies them to the case',
        'Allowing any expert opinion so long as the expert personally witnessed the accident',
        'Requiring every scientific technique to satisfy all five Daubert factors unanimously',
        'Letting the jury decide reliability without any Rule 702 or Rule 403 screening'
      ],
      answer: 0,
      explanation: 'FRE 702 requires qualification, fit/helpfulness, sufficient data, reliable methodology (flexible Daubert factors), and reliable application to the facts.'
    },
    {
      id: 'evid-8',
      subject: 'Evidence',
      subtopic: 'Privileges',
      rule: 'FRE 501 & Attorney-Client Scope',
      q: 'Which statement accurately states the scope of the Attorney-Client Privilege?',
      choices: [
        'It protects confidential communications made to obtain legal advice, but does NOT shield underlying facts or pre-existing independent documents handed to a lawyer',
        'Handing any pre-existing business ledger to an attorney makes that document permanently privileged',
        'Federal common law governs privilege even on state-law claims in diversity cases',
        'Attorney-client privilege can never be waived by the client'
      ],
      answer: 0,
      explanation: 'Attorney-client privilege shields confidential legal-advice communications (not underlying facts or pre-existing objects/documents); under FRE 501, state privilege law governs state-law claims in diversity.'
    }
  ];

  /* ========================================================================
     2. GOOGLE DOC DISGUISE MODE — SUBJECT-MATCHED OUTLINE PROSE
        Matches the chalkboard's active subject without leaking Cold Call answers!
     ======================================================================== */
  const OUTLINE_PROSE = {
    'Torts': {
      docTitle: 'Torts_Outline_Notes',
      figTitle: 'Figure 2.1 — Negligence & Causation Evaluation Matrix',
      topHtml: `
        <p class="gdoc-h1">I. TORTS: PRIMA FACIE NEGLIGENCE &amp; CAUSAL STRUCTURE</p>
        <p class="gdoc-p"><strong>A. Analytical Sequence:</strong> Modern tort claims organize liability around five baseline inquiries—duty of due care, breach of that standard, factual causation, scope of liability (proximate cause), and legally cognizable physical harm to person or property.</p>
        <p class="gdoc-p"><strong>B. Policy Tension:</strong> Courts balance deterrence of unreasonable risks against administrative manageability so tort duties remain predictable for ordinary actors and commercial enterprises.</p>
      `,
      bottomHtml: `
        <p class="gdoc-p"><strong>C. Case Synthesis Notes:</strong> Always separate factual cause-in-fact from normative scope-of-liability limits before evaluating partial or complete affirmative defenses at the remedies stage.</p>
      `
    },
    'Contracts': {
      docTitle: 'Contracts_Formation_Outline',
      figTitle: 'Figure 3.2 — Mutual Assent & Bargain Exchange Flow',
      topHtml: `
        <p class="gdoc-h1">II. CONTRACTS: ASSENT, BARGAIN STRUCTURE &amp; INTERPRETATION</p>
        <p class="gdoc-p"><strong>A. Objective Theory of Assent:</strong> Contract formation turns on outward manifestations of mutual assent judged by how a reasonable counterparty would understand the parties’ words and conduct.</p>
        <p class="gdoc-p"><strong>B. Governing Regimes:</strong> Identify at the outset whether common law (services, real estate, employment) or UCC Article 2 (transactions in movable goods) supplies the default rules.</p>
      `,
      bottomHtml: `
        <p class="gdoc-p"><strong>C. Drafting Takeaway:</strong> Written agreements aim to preserve commercial predictability, though equitable doctrines remain available when formal bargain elements break down.</p>
      `
    },
    'Civil Procedure': {
      docTitle: 'CivPro_Jurisdiction_Outline',
      figTitle: 'Figure 4.1 — Federal Forum Selection & Pleading Matrix',
      topHtml: `
        <p class="gdoc-h1">III. CIVIL PROCEDURE: FORUM AUTHORITY &amp; LIFECYCLE OF A SUIT</p>
        <p class="gdoc-p"><strong>A. Threshold Gatekeeping:</strong> Before reaching the merits, a federal district court must confirm constitutional and statutory authority over both the dispute and the litigants, alongside proper geographic localization.</p>
        <p class="gdoc-p"><strong>B. Procedural Posture:</strong> Track deadlines from service of the Rule 8 complaint through pre-answer motions, discovery scoping, dispositive motions, and final judgment.</p>
      `,
      bottomHtml: `
        <p class="gdoc-p"><strong>C. Exam Checklist:</strong> Distinguish defects that belong to the court’s structural power from personal objections that litigants can forfeit through silence or appearance.</p>
      `
    },
    'Criminal Law': {
      docTitle: 'CrimLaw_Doctrine_Outline',
      figTitle: 'Figure 5.1 — Culpability & Offense Structure Model',
      topHtml: `
        <p class="gdoc-h1">IV. CRIMINAL LAW: ELEMENTS OF CULPABILITY &amp; GRADING</p>
        <p class="gdoc-p"><strong>A. Principle of Legality:</strong> Criminal punishment requires clear statutory notice, concurrence between prohibited conduct and culpable mental state, and proof beyond a reasonable doubt on every element.</p>
        <p class="gdoc-p"><strong>B. Common Law vs. Model Penal Code:</strong> Contrast traditional offense-specific mental states against the MPC’s element-by-element culpability hierarchy across conduct, attendant circumstances, and results.</p>
      `,
      bottomHtml: `
        <p class="gdoc-p"><strong>C. Statutory Reading Tip:</strong> Map every material element before testing inchoate extensions, group liability theories, or affirmative justifications and excuses.</p>
      `
    },
    'Property': {
      docTitle: 'Property_Estates_Outline',
      figTitle: 'Figure 6.1 — Title Conveyance & Land-Use Diagram',
      topHtml: `
        <p class="gdoc-h1">V. PROPERTY: OWNERSHIP BUNDLES, CONVEYANCING &amp; LAND USE</p>
        <p class="gdoc-p"><strong>A. Bundle of Sticks Framework:</strong> Property law allocates rights to exclude, possess, use, and transfer across time, balancing free alienability of land against grantor intent and neighbor reliance.</p>
        <p class="gdoc-p"><strong>B. Timeline Diagramming:</strong> On every conveyance problem, track the exact state of title chronologically from the original grantor through each subsequent transfer or condition.</p>
      `,
      bottomHtml: `
        <p class="gdoc-p"><strong>C. Recording Practice:</strong> Public land indexes lower transaction costs by letting prospective buyers verify title chains and discover private land-use burdens prior to closing.</p>
      `
    },
    'Constitutional Law': {
      docTitle: 'ConLaw_Structure_Outline',
      figTitle: 'Figure 7.1 — Structural Power & Judicial Review Flow',
      topHtml: `
        <p class="gdoc-h1">VI. CONSTITUTIONAL LAW: STRUCTURAL AUTHORITY &amp; LIMITS</p>
        <p class="gdoc-p"><strong>A. Dual Structural Architecture:</strong> Constitutional analysis proceeds along two axes—horizontal separation of powers among the federal branches and vertical federalism dividing authority between the nation and the states.</p>
        <p class="gdoc-p"><strong>B. Threshold Reviewability:</strong> Federal courts resolve concrete legal disputes rather than abstract policy debates, policing access to the judiciary before evaluating substantive validity.</p>
      `,
      bottomHtml: `
        <p class="gdoc-p"><strong>C. Analytical Framing:</strong> Identify the enumerated source of government authority first, then test whether an external structural or individual-rights limitation constrains that exercise.</p>
      `
    },
    'Evidence': {
      docTitle: 'Evidence_FRE_Outline',
      figTitle: 'Figure 8.1 — Admissibility & Foundation Gatekeeping Tree',
      topHtml: `
        <p class="gdoc-h1">VII. EVIDENCE: FEDERAL RULES ADMISSIBILITY FRAMEWORK</p>
        <p class="gdoc-p"><strong>A. Gatekeeping Sequence:</strong> Every evidentiary objection begins with relevance and balancing under Article IV before screening specialized exclusions, witness competency, authentication, and reliability rules.</p>
        <p class="gdoc-p"><strong>B. Purpose-Driven Analysis:</strong> Because admissibility frequently hinges on the exact factual inference being argued, always articulate the proponent’s precise chain of reasoning on the record.</p>
      `,
      bottomHtml: `
        <p class="gdoc-p"><strong>C. Trial Foundation Note:</strong> Distinguish preliminary fact determinations decided by the judge under Rule 104(a) from conditional relevance questions ultimately weighed by the jury.</p>
      `
    }
  };

  /* ========================================================================
     3. PANIC FAKE-TYPING LECTURE NOTE STREAMS (ESC INSIDE DISGUISE MODE)
     ======================================================================== */
  const FAKE_TYPE_STREAMS = {
    'Torts': 'Professor emphasized separating duty from breach during the prima facie analysis. Compare reasonable person standard against economic balancing when precautions are inexpensive relative to expected loss. Note how foreseeability operates differently at the duty threshold versus proximate cause allocation, and double-check how comparative fault statutes apportion percentages across multiple defendants. ',
    'Contracts': 'Key lecture takeaway: distinguish mutual assent formation issues from post-formation interpretation disputes. Under the objective theory, unspoken subjective reservations do not defeat a manifested bargain. Watch for UCC Article 2 departures from the mirror-image rule, verify whether reliance remedies adjust damages as justice requires, and flag integration clauses before testing extrinsic negotiations. ',
    'Civil Procedure': 'Walk through the forum checklist sequentially: confirm statutory authorization before constitutional due process analysis. Keep subject matter jurisdiction separate from personal jurisdiction and venue since SMJ cannot be waived by party consent. On joinder and preclusion hypos, map whether the competing claims arise out of the same common nucleus of operative fact or transaction. ',
    'Criminal Law': 'Break every statute down into conduct, attendant circumstance, and result elements before assigning mens rea tiers. Remember the concurrence requirement linking culpable state of mind with the voluntary act or omission backed by a legal duty. Flag whether the jurisdiction follows common-law classifications or Model Penal Code definitions for inchoate offenses and affirmative defenses. ',
    'Property': 'Diagram the state of title at every chronological step before classifying present possessory estates and future interests. Note the strong judicial preference for free alienability and vested remainders over forfeitures. In land-sale disputes, verify Statute of Frauds compliance, effective delivery, title warranties, and priority under the applicable statutory recording framework. ',
    'Constitutional Law': 'Start every structural essay with threshold justiciability—confirming a concrete, non-speculative dispute properly timed for adjudication. Then isolate the specific constitutional text granting federal authority before weighing Tenth Amendment federalism limits or interbranch separation-of-powers tensions. Cite historical practice as persuasive context rather than a substitute for text. ',
    'Evidence': 'Always state the exact evidentiary purpose for which the item is offered before testing admissibility objections. Screen threshold probative value against Rule 403 unfair prejudice, check whether multiple layers of out-of-court statements require independent bases under Rule 805, and confirm proper witness foundation or authentication before moving the exhibit into evidence. '
  };

  /* ========================================================================
     4. LEGAL VOCABULARY SET FOR 20-MINUTE LOCKOUT NOTES VERIFIER
     ======================================================================== */
  const LEGAL_TERMS = [
    'court', 'rule', 'holding', 'issue', 'plaintiff', 'defendant', 'statute', 'doctrine',
    'negligence', 'duty', 'breach', 'causation', 'proximate', 'damages', 'tort', 'liability',
    'contract', 'offer', 'acceptance', 'consideration', 'estoppel', 'promissory', 'parol', 'frauds',
    'jurisdiction', 'venue', 'diversity', 'federal', 'motion', 'pleading', 'preclusion', 'erie',
    'mens', 'actus', 'intent', 'conspiracy', 'attempt', 'accomplice', 'defense', 'homicide',
    'property', 'estate', 'easement', 'covenant', 'recording', 'notice', 'title', 'deed', 'tenant',
    'standing', 'commerce', 'congress', 'scrutiny', 'amendment', 'constitutional', 'executive', 'privilege',
    'hearsay', 'evidence', 'witness', 'declarant', 'relevance', 'prejudice', 'exception', 'impeachment',
    'daubert', 'objection', 'testimony', 'admissible', 'burden', 'standard', 'reasonable', 'foreseeable'
  ];

  /* ========================================================================
     5. ANTI-CHEAT QUESTION SELECTOR & VERIFIER API
     ======================================================================== */
  function shuffleChoices(question) {
    const tagged = question.choices.map((text, idx) => ({
      text,
      isCorrect: idx === question.answer
    }));
    for (let i = tagged.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = tagged[i];
      tagged[i] = tagged[j];
      tagged[j] = tmp;
    }
    return {
      id: question.id,
      subject: question.subject,
      subtopic: question.subtopic,
      rule: question.rule,
      q: question.q,
      choices: tagged.map((t) => t.text),
      answer: tagged.findIndex((t) => t.isCorrect),
      explanation: question.explanation
    };
  }

  function pickQuestion(boardSlide, recentIds) {
    const recent = new Set(Array.isArray(recentIds) ? recentIds : []);
    const activeSubject = boardSlide && boardSlide.subject ? boardSlide.subject : null;
    const activeSubtopic = boardSlide && boardSlide.subtopic ? boardSlide.subtopic : null;

    // 1. Primary Rule: SAME overall subject as chalkboard, DIFFERENT subtopic (answer NEVER on board!)
    let pool = QUESTIONS.filter((q) =>
      (!activeSubject || q.subject === activeSubject) &&
      (!activeSubtopic || q.subtopic !== activeSubtopic)
    );

    // Fallback if somehow empty: any question whose subtopic is not on the chalkboard
    if (!pool.length) {
      pool = QUESTIONS.filter((q) => !activeSubtopic || q.subtopic !== activeSubtopic);
    }

    // Prefer questions not recently asked
    const fresh = pool.filter((q) => !recent.has(q.id));
    const candidates = fresh.length ? fresh : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || QUESTIONS[0];

    return shuffleChoices(chosen);
  }

  function getOutlineProse(subject) {
    return OUTLINE_PROSE[subject] || OUTLINE_PROSE['Torts'];
  }

  function getFakeTypeText(subject) {
    return FAKE_TYPE_STREAMS[subject] || FAKE_TYPE_STREAMS['Torts'];
  }

  function verifyClassNotes(rawText) {
    const cleaned = String(rawText || '').trim();
    const words = cleaned.toLowerCase().match(/[a-z]{2,}/g) || [];
    const wordCount = words.length;

    if (wordCount < 60) {
      return {
        ok: false,
        wordCount,
        matchedTerms: 0,
        message: `Need ${60 - wordCount} more words of real class notes (${wordCount}/60).`
      };
    }

    // Guard against copy-paste spam (e.g. "court court court...")
    const uniqueWords = new Set(words);
    const uniqueRatio = uniqueWords.size / wordCount;
    if (uniqueRatio < 0.34) {
      return {
        ok: false,
        wordCount,
        matchedTerms: 0,
        message: 'Too much repeated text — paste real class lecture notes.'
      };
    }

    let matchedTerms = 0;
    LEGAL_TERMS.forEach((term) => {
      if (uniqueWords.has(term)) matchedTerms++;
    });

    if (matchedTerms < 4) {
      return {
        ok: false,
        wordCount,
        matchedTerms,
        message: `Include real legal/class concepts (${matchedTerms}/4 key terms found).`
      };
    }

    return {
      ok: true,
      wordCount,
      matchedTerms,
      message: `Verified (${wordCount} words • ${matchedTerms} legal concepts). Ready to unlock!`
    };
  }

  window.ColdCallBank = {
    QUESTIONS,
    OUTLINE_PROSE,
    FAKE_TYPE_STREAMS,
    pickQuestion,
    getOutlineProse,
    getFakeTypeText,
    verifyClassNotes
  };
})();
