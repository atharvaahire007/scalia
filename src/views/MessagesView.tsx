import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { MessageAttachment, MessageAttachmentType, MilestoneSubmissionPayload } from '../types';
import { FilePreviewerModal, FilePreviewItem } from '../components/FilePreviewerModal';
import { 
  Search, 
  Send, 
  Paperclip, 
  Lock, 
  FileText, 
  ShieldCheck, 
  Eye,
  CheckCircle2, 
  Clock, 
  ExternalLink,
  ChevronRight,
  ChevronDown,
  Download,
  Code,
  Copy,
  Check,
  FolderArchive,
  Link2,
  Terminal,
  AlertCircle,
  Pin,
  X,
  Layers,
  CheckCheck,
  PanelRightClose,
  PanelRightOpen,
  Calendar,
  Share2,
  Smile,
  Mic,
  Phone,
  Video,
  MoreVertical,
  Play,
  Pause,
  Volume2,
  VolumeX,
  FileCode,
  PhoneOff,
  UserCheck,
  ArrowLeft,
  CircleDot,
  Plus,
  MessageSquare,
  Sparkles,
  Zap,
  Briefcase
} from 'lucide-react';

export interface PredefinedMessage {
  id: string;
  category: string;
  title: string;
  badge: string;
  text: string;
}

export const FREELANCER_STARTER_MESSAGES: PredefinedMessage[] = [
  {
    id: 'fl-start-1',
    category: 'Milestone 1 Kickoff',
    title: 'Ready for Milestone 1 Development',
    badge: 'Milestone 1',
    text: "Hi! I have reviewed your project requirements and scope. I am ready to begin work on Milestone 1 today. Please let me know if you have any repository access or staging credentials to share."
  },
  {
    id: 'fl-start-2',
    category: 'Architecture',
    title: 'Technical Schema & Plan Ready',
    badge: 'Architecture',
    text: "Greetings! I've prepared the initial database schema and module design for your review. Would you prefer a quick 10-minute sync call or should I post the documentation link here?"
  },
  {
    id: 'fl-start-3',
    category: 'Clarification',
    title: 'API & Validation Scope Query',
    badge: 'Clarification',
    text: "Hello! Before implementing the core services, could we clarify the expected API response schema and validation rules for this milestone? Looking forward to your guidance."
  },
  {
    id: 'fl-start-4',
    category: 'Sprint Timeline',
    title: 'Sprint Commitment & Preview Update',
    badge: 'Timeline',
    text: "Hi! Development is progressing smoothly. I will have our first preview build deployed to the staging environment by tomorrow EOD for your early feedback."
  },
  {
    id: 'fl-start-5',
    category: 'Deliverable Verification',
    title: 'Staging Deployment Ready for Review',
    badge: 'Verification',
    text: "Hello! All deliverables for the current milestone have been uploaded and deployed to staging. Ready for your review and sign-off so we can proceed with the vault release."
  }
];

export const CLIENT_STARTER_MESSAGES: PredefinedMessage[] = [
  {
    id: 'cl-start-1',
    category: 'Project Welcome',
    title: 'Welcome & Timeline Confirmation',
    badge: 'Kickoff',
    text: "Hi! Thanks for connecting. We're excited to work with you on this project. Please review the project specifications and let me know your estimated timeline for Milestone 1."
  },
  {
    id: 'cl-start-2',
    category: 'Vault Protection',
    title: 'Milestone Vault Funded & Secured',
    badge: 'Vault Funded',
    text: "Hello! The payment vault for Milestone 1 is funded and secured under RBI guidelines. Please go ahead and start development. Let me know if you need any assistance."
  },
  {
    id: 'cl-start-3',
    category: 'Progress Check',
    title: 'Milestone Progress Check-in',
    badge: 'Progress Check',
    text: "Hi! Just checking in on how development is coming along for the current milestone. Do you need any assistance, third-party API keys, or design assets from our side?"
  },
  {
    id: 'cl-start-4',
    category: 'Access & Assets',
    title: 'Repository & Credentials Shared',
    badge: 'Access Shared',
    text: "Please find the staging repository permissions and credentials shared with your account. Let me know once you've verified access so we're all aligned."
  },
  {
    id: 'cl-start-5',
    category: 'Deliverable Review',
    title: 'Deliverables Received & Under Review',
    badge: 'Under Review',
    text: "Hello! Thank you for submitting the milestone package. Our engineering team is currently testing the staging preview and we will release the vault funds shortly upon sign-off."
  }
];

interface MessagesViewProps {
  navigate: (route: string, params?: Record<string, string>) => void;
  initialConversationId?: string;
}

export const MessagesView: React.FC<MessagesViewProps> = ({ navigate, initialConversationId }) => {
  const { 
    currentUser, 
    conversations, 
    messages, 
    sendMessage, 
    toggleMessageReaction,
    submitMilestoneFromChat,
    approveAndReleaseMilestone,
    requestMilestoneRevision,
    contracts,
    projects,
    showToast,
    openAuthModal
  } = useApp();

  // Active conversation state
  const [activeConversationId, setActiveConversationId] = useState<string>(
    initialConversationId || conversations[0]?.id || ''
  );

  // Sync if initialConversationId changes
  useEffect(() => {
    if (initialConversationId && conversations.some(c => c.id === initialConversationId)) {
      setActiveConversationId(initialConversationId);
    }
  }, [initialConversationId, conversations]);

  // Sidebar filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [threadFilter, setThreadFilter] = useState<'all' | 'unread' | 'contracts' | 'review'>('all');

  // Chat search within active thread
  const [isChatSearchOpen, setIsChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');

  // Input states
  const [inputText, setInputText] = useState('');
  const [stagedAttachments, setStagedAttachments] = useState<MessageAttachment[]>([]);
  const [isCopiedCode, setIsCopiedCode] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [showSidebarMenu, setShowSidebarMenu] = useState(false);

  // Voice note simulator state
  const [isPlayingVoice, setIsPlayingVoice] = useState<string | null>(null);
  const [voiceProgress, setVoiceProgress] = useState(0);

  // Simulated calling modal
  const [callModal, setCallModal] = useState<{ open: boolean; type: 'voice' | 'video'; name: string; avatar: string } | null>(null);
  const [callMuted, setCallMuted] = useState(false);

  // Right Drawer: Contact Info Drawer
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'overview' | 'resources' | 'milestones'>('overview');

  // Interactive Modals
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [isMilestoneSubmitModalOpen, setIsMilestoneSubmitModalOpen] = useState(false);
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);

  // Form states for Attachment Modal
  const [attachType, setAttachType] = useState<MessageAttachmentType>('document');
  const [attachName, setAttachName] = useState('');
  const [attachUrl, setAttachUrl] = useState('');
  const [attachSize, setAttachSize] = useState('2.4 MB');

  // Form states for Code Modal
  const [codeLang, setCodeLang] = useState('typescript');
  const [codeFilename, setCodeFilename] = useState('handler.ts');
  const [codeContent, setCodeContent] = useState('');

  // Form states for Milestone Submit Modal
  const [submitMilestoneId, setSubmitMilestoneId] = useState('');
  const [submitDeliverableUrl, setSubmitDeliverableUrl] = useState('');
  const [submitNotes, setSubmitNotes] = useState('');
  const [submitFileName, setSubmitFileName] = useState('');

  // Form states for Revision Modal
  const [revisionMilestoneId, setRevisionMilestoneId] = useState('');
  const [revisionNotes, setRevisionNotes] = useState('');

  // Universal In-Conversation File Previewer State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewFiles, setPreviewFiles] = useState<FilePreviewItem[]>([]);
  const [previewInitialIndex, setPreviewInitialIndex] = useState(0);

  // Strictly internal chat container ref to FIX AUTO-DOWN BUG
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Account ID Access Enforcement: whoever account is logged in, they can ONLY have their ID access
  const accessibleConversations = conversations.filter(c => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    if (currentUser.role === 'client') {
      return c.clientId === currentUser.id || c.clientName.toLowerCase() === currentUser.name.toLowerCase();
    }
    // Freelancer
    return c.freelancerId === currentUser.id || c.freelancerName.toLowerCase() === currentUser.name.toLowerCase();
  });

  // Keep activeConversationId synced with accessible conversations
  useEffect(() => {
    if (accessibleConversations.length > 0) {
      const isCurrentAccessible = accessibleConversations.some(c => c.id === activeConversationId);
      if (!isCurrentAccessible) {
        setActiveConversationId(accessibleConversations[0].id);
      }
    }
  }, [accessibleConversations, activeConversationId]);

  const activeConv = accessibleConversations.find(c => c.id === activeConversationId) || accessibleConversations[0] || null;
  const rawActiveMessages = activeConv ? messages.filter(m => m.conversationId === activeConv.id) : [];
  const linkedContract = contracts.find(c => c.projectId === activeConv?.projectId);
  const linkedProject = projects.find(p => p.id === activeConv?.projectId);

  // Consumed conversations tracker: once conversation is consumed, popup and hint message do NOT show
  const [consumedConversations, setConsumedConversations] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(`kaamsetu_consumed_convs_${currentUser?.id || 'default'}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Toggle on-demand templates drawer
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);

  // Check if current conversation has been consumed (either tracked in state or user already has sent messages in it)
  const isConversationConsumed = Boolean(
    activeConv && (
      consumedConversations[activeConv.id] ||
      (currentUser && rawActiveMessages.some(m => m.senderId === currentUser.id))
    )
  );

  const markConversationConsumed = (convId: string) => {
    setConsumedConversations(prev => {
      const updated = { ...prev, [convId]: true };
      try {
        localStorage.setItem(`kaamsetu_consumed_convs_${currentUser?.id || 'default'}`, JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
      return updated;
    });
  };

  const starterMessages = currentUser?.role === 'client' 
    ? CLIENT_STARTER_MESSAGES 
    : FREELANCER_STARTER_MESSAGES;

  const handleSelectStarterMessage = (text: string, sendImmediately = false) => {
    if (!activeConv) return;
    markConversationConsumed(activeConv.id);
    if (sendImmediately) {
      sendMessage(activeConv.id, text);
      setTimeout(() => scrollToBottomInternal('smooth'), 50);
    } else {
      setInputText(text);
    }
  };

  const handleDismissStarterPopup = () => {
    if (!activeConv) return;
    markConversationConsumed(activeConv.id);
  };

  // Filter messages by in-chat search if active
  const activeMessages = chatSearchQuery.trim()
    ? rawActiveMessages.filter(m => 
        m.text.toLowerCase().includes(chatSearchQuery.toLowerCase()) ||
        m.senderName.toLowerCase().includes(chatSearchQuery.toLowerCase()) ||
        m.attachmentName?.toLowerCase().includes(chatSearchQuery.toLowerCase())
      )
    : rawActiveMessages;

  // Active milestone in contract
  const currentActiveMilestone = linkedContract?.milestones.find(
    m => m.status === 'submitted' || m.status === 'in_progress' || m.status === 'revision_requested'
  ) || linkedContract?.milestones[0];

  // Internal scroll function that NEVER touches window scroll
  const scrollToBottomInternal = (behavior: 'auto' | 'smooth' = 'smooth') => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior
      });
    }
  };

  // Only scroll internally when conversation switches or new message is added
  useEffect(() => {
    scrollToBottomInternal('auto');
  }, [activeConversationId]);

  // Handle voice note animation simulation
  useEffect(() => {
    let timer: any;
    if (isPlayingVoice) {
      timer = setInterval(() => {
        setVoiceProgress(prev => {
          if (prev >= 100) {
            setIsPlayingVoice(null);
            return 0;
          }
          return prev + 5;
        });
      }, 250);
    } else {
      setVoiceProgress(0);
    }
    return () => clearInterval(timer);
  }, [isPlayingVoice]);

  // Filtered conversations from accessibleConversations
  const filteredConversations = accessibleConversations.filter(c => {
    const otherParty = currentUser?.role === 'client' ? c.freelancerName : c.clientName;
    const matchesSearch = 
      otherParty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.projectTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (threadFilter === 'unread') {
      return (c.unreadCount || 0) > 0;
    }
    if (threadFilter === 'contracts') {
      return c.contractStatus === 'active';
    }
    if (threadFilter === 'review') {
      const contract = contracts.find(cnt => cnt.projectId === c.projectId);
      return contract?.milestones.some(m => m.status === 'submitted');
    }
    return true;
  });

  // Extract all shared resources in the current conversation
  const sharedResources = rawActiveMessages.reduce<Array<{ msgId: string; timestamp: string; sender: string } & MessageAttachment>>((acc, msg) => {
    if (msg.attachments && msg.attachments.length > 0) {
      msg.attachments.forEach(att => {
        acc.push({
          ...att,
          msgId: msg.id,
          timestamp: msg.timestamp,
          sender: msg.senderName
        });
      });
    } else if (msg.attachmentName) {
      acc.push({
        name: msg.attachmentName,
        size: msg.attachmentSize || '3.2 MB',
        type: msg.attachmentType || 'document',
        url: msg.attachmentUrl || undefined,
        extension: msg.attachmentName.split('.').pop()?.toUpperCase() || 'FILE',
        msgId: msg.id,
        timestamp: msg.timestamp,
        sender: msg.senderName
      });
    }
    if (msg.codeSnippet) {
      acc.push({
        name: msg.codeSnippet.filename || `${msg.codeSnippet.language}-snippet`,
        size: `${msg.codeSnippet.code.split('\n').length} lines`,
        type: 'code',
        language: msg.codeSnippet.language,
        extension: 'CODE',
        msgId: msg.id,
        timestamp: msg.timestamp,
        sender: msg.senderName
      });
    }
    return acc;
  }, []);

  // Common Emojis
  const commonEmojis = ['👍', '❤️', '👏', '🚀', '✅', '🔥', '🙏', '💯', '✨', '🎉', '💡', '👌', '😊', '🤝'];

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeConv) return;
    if (!inputText.trim() && stagedAttachments.length === 0) return;

    // Mark conversation consumed so starter popup and hint message do not show
    markConversationConsumed(activeConv.id);

    if (stagedAttachments.length > 0) {
      sendMessage(activeConv.id, inputText, {
        attachments: stagedAttachments,
        attachmentName: stagedAttachments[0].name,
        attachmentSize: stagedAttachments[0].size,
        attachmentType: stagedAttachments[0].type,
        attachmentUrl: stagedAttachments[0].url
      });
      setStagedAttachments([]);
    } else {
      sendMessage(activeConv.id, inputText);
    }

    setInputText('');
    setShowEmojiPicker(false);
    setShowAttachMenu(false);

    setTimeout(() => {
      scrollToBottomInternal('smooth');
    }, 50);
  };

  const handleSendVoiceNote = () => {
    if (!activeConv) return;
    markConversationConsumed(activeConv.id);
    sendMessage(activeConv.id, '🎤 Audio Briefing (0:38)', {
      attachmentName: 'Voice-Briefing-Notes.m4a',
      attachmentSize: '480 KB',
      attachmentType: 'archive'
    });
    showToast('Voice Note Sent', 'Audio memo delivered to conversation', 'info');
    setTimeout(() => scrollToBottomInternal('smooth'), 50);
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setIsCopiedCode(id);
    showToast('Code Copied to Clipboard', undefined, 'info');
    setTimeout(() => setIsCopiedCode(null), 2500);
  };

  const handleAddAttachment = () => {
    if (!attachName.trim()) {
      showToast('Attachment Name Required', 'Please enter a filename or resource title', 'warning');
      return;
    }

    const newAttachment: MessageAttachment = {
      name: attachName.trim(),
      size: attachSize,
      type: attachType,
      url: attachUrl.trim() || undefined,
      extension: attachName.split('.').pop()?.toUpperCase() || attachType.toUpperCase()
    };

    setStagedAttachments(prev => [...prev, newAttachment]);
    setIsAttachModalOpen(false);
    setAttachName('');
    setAttachUrl('');
    showToast('Resource Staged', `${newAttachment.name} added to message`, 'info');
  };

  const handleSendCodeSnippet = () => {
    if (!codeContent.trim()) {
      showToast('Code Content Required', 'Please input the code to share', 'warning');
      return;
    }

    sendMessage(activeConv.id, inputText || `Shared ${codeFilename || 'code snippet'} (${codeLang}):`, {
      codeSnippet: {
        language: codeLang,
        filename: codeFilename || `code.${codeLang === 'typescript' ? 'ts' : 'py'}`,
        code: codeContent
      }
    });

    setIsCodeModalOpen(false);
    setCodeContent('');
    setInputText('');
    showToast('Code Snippet Sent', `Sent ${codeFilename} to the chat`, 'success');
    setTimeout(() => scrollToBottomInternal('smooth'), 50);
  };

  const handleMilestoneSubmit = () => {
    if (!submitDeliverableUrl.trim()) {
      showToast('Deliverable URL Required', 'Please provide a GitHub, Staging, or Cloud Drive link', 'warning');
      return;
    }

    if (!linkedContract) return;

    const targetMilestone = linkedContract.milestones.find(m => m.id === submitMilestoneId) || currentActiveMilestone;
    if (!targetMilestone) return;

    const attachments: MessageAttachment[] = [
      {
        name: submitFileName || `${targetMilestone.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-deliverable.zip`,
        size: '34.8 MB',
        type: 'archive',
        url: submitDeliverableUrl,
        extension: 'ZIP',
        checksum: 'sha256:' + Math.random().toString(36).substring(2, 10)
      },
      {
        name: 'Live Staging URL',
        size: 'HTTP 200 OK',
        type: 'link',
        url: submitDeliverableUrl,
        extension: 'WEB'
      }
    ];

    submitMilestoneFromChat(
      activeConv.id,
      linkedContract.id,
      targetMilestone.id,
      submitDeliverableUrl,
      submitNotes || `Submitted deliverables for: ${targetMilestone.title}`,
      attachments
    );

    setIsMilestoneSubmitModalOpen(false);
    setSubmitDeliverableUrl('');
    setSubmitNotes('');
    setSubmitFileName('');
    setTimeout(() => scrollToBottomInternal('smooth'), 50);
  };

  const handleApproveMilestone = (milestoneId: string) => {
    if (!linkedContract) return;
    const milestone = linkedContract.milestones.find(m => m.id === milestoneId);
    if (!milestone) return;

    approveAndReleaseMilestone(linkedContract.id, milestoneId);

    sendMessage(activeConv.id, `✅ Milestone Approved: "${milestone.title}". ₹${(milestone.amountPaise / 100).toLocaleString('en-IN')} has been approved and released to freelancer balance.`);

    showToast(
      'Milestone Approved & Released',
      `₹${(milestone.amountPaise / 100).toLocaleString('en-IN')} released to balance.`,
      'success'
    );
    setTimeout(() => scrollToBottomInternal('smooth'), 50);
  };

  const handleRequestRevision = () => {
    if (!revisionNotes.trim()) {
      showToast('Revision Notes Required', 'Please describe the adjustments required.', 'warning');
      return;
    }
    if (!linkedContract) return;

    const targetMilestone = linkedContract.milestones.find(m => m.id === revisionMilestoneId) || currentActiveMilestone;
    if (!targetMilestone) return;

    requestMilestoneRevision(linkedContract.id, targetMilestone.id, revisionNotes);

    sendMessage(activeConv.id, `⚠️ Revision Requested for "${targetMilestone.title}":\n\n${revisionNotes}`);

    setIsRevisionModalOpen(false);
    setRevisionNotes('');
    showToast('Revision Requested', 'Freelancer has been notified with revision notes.', 'info');
    setTimeout(() => scrollToBottomInternal('smooth'), 50);
  };

  const simulateDownload = (fileName: string, fileUrl?: string) => {
    if (fileUrl && (fileUrl.startsWith('/') || fileUrl.startsWith('http'))) {
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Downloading File', `Starting download for "${fileName}"`, 'success');
      return;
    }
    showToast('Downloading Asset', `Starting download for "${fileName}"...`, 'info');
  };

  const openPreviewerForAttachment = (
    att: MessageAttachment,
    allAttachments?: MessageAttachment[],
    senderName?: string,
    timestamp?: string
  ) => {
    const list = allAttachments && allAttachments.length > 0 ? allAttachments : [att];
    const items: FilePreviewItem[] = list.map(item => ({
      name: item.name,
      size: item.size,
      type: item.type,
      url: item.url,
      previewUrl: item.previewUrl || (item.url && (item.url.startsWith('/') || item.url.startsWith('http')) ? item.url : undefined),
      extension: item.extension || item.name.split('.').pop()?.toUpperCase(),
      senderName: senderName || otherPartyName,
      timestamp: timestamp,
      checksum: item.checksum,
      content: item.content
    }));

    const foundIdx = items.findIndex(i => i.name === att.name);
    setPreviewFiles(items);
    setPreviewInitialIndex(foundIdx >= 0 ? foundIdx : 0);
    setIsPreviewOpen(true);
  };

  // Other party details
  const isClient = currentUser?.role === 'client';
  const otherPartyName = isClient ? activeConv?.freelancerName : activeConv?.clientName;
  const otherPartyAvatar = isClient 
    ? activeConv?.freelancerAvatar 
    : (activeConv?.clientAvatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80');

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 mx-auto shadow-xs">
          <MessageSquare className="w-8 h-8" />
        </div>
        <div>
          <span className="text-xs font-bold text-indigo-800 uppercase tracking-wider bg-indigo-100/70 px-2.5 py-1 rounded">
            Project Messenger
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-3">Sign In to Access Secured Messenger</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
            Communicate securely regarding project requirements, milestones, and deliverable reviews under RBI protected vault guidelines.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => openAuthModal(undefined, 'login')}
            className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs flex items-center justify-center gap-2"
          >
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => openAuthModal(undefined, 'signup')}
            className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-xs flex items-center justify-center gap-2"
          >
            <span>Create Account</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-slate-100 flex flex-col justify-between overflow-hidden">
      {/* Top Banner Matching Website Header / Palette */}
      <div className="absolute top-0 left-0 right-0 h-28 bg-indigo-600 border-b border-indigo-700 z-0 pointer-events-none" />

      {/* Main Framed Application Window */}
      <div className="relative z-10 w-full max-w-[1560px] mx-auto my-2 md:my-4 px-2 sm:px-4 flex-1 flex flex-col">
        {/* Clean, Non-Switchable Identity Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 text-xs text-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0 shadow-2xs">
              <MessageSquare className="w-4 h-4 text-indigo-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-wide text-white text-sm">Project Messenger</span>
                <span className="text-[10px] font-semibold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  RBI Vault Protected
                </span>
              </div>
              <p className="text-[11px] text-indigo-200">
                Direct, end-to-end audit-trailed communication for deliverables & milestone approvals.
              </p>
            </div>
          </div>

          {/* Authenticated Logged-In Identity Card (Locked ID Access) */}
          <div className="flex items-center gap-2.5 bg-indigo-900/60 backdrop-blur-xs border border-indigo-400/30 px-3 py-1.5 rounded-lg shadow-xs">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-7 h-7 rounded-full object-cover border border-white/50"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-400 rounded-full border border-indigo-950" />
            </div>
            <div className="text-left leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white text-xs">{currentUser.name}</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-700/80 text-indigo-100 uppercase tracking-wider font-semibold border border-indigo-500/30">
                  {currentUser.role}
                </span>
              </div>
              <div className="text-[10px] text-indigo-200 flex items-center gap-1 mt-0.5">
                <UserCheck className="w-3 h-3 text-emerald-400" />
                <span className="font-mono">Account ID: {currentUser.id}</span>
                <span>·</span>
                <span className="text-emerald-300">Verified Access</span>
              </div>
            </div>
          </div>
        </div>

        {/* Framed Dashboard Window */}
        <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden flex flex-1 h-[780px] max-h-[82vh]">
          {/* ============================================================ */}
          {/* 1. LEFT SIDEBAR: CHAT LIST */}
          {/* ============================================================ */}
          <div className="w-[340px] sm:w-[380px] md:w-[410px] bg-white border-r border-slate-200 flex flex-col shrink-0 select-none">
            {/* Sidebar Header */}
            <div className="h-15 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-300"
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                </div>
                <div className="leading-tight">
                  <span className="font-bold text-slate-900 text-sm block truncate max-w-[130px]">
                    {currentUser.name}
                  </span>
                  <span className="text-[11px] text-slate-500 capitalize">
                    {currentUser.role}
                  </span>
                </div>
              </div>

              {/* Action Icons */}
              <div className="flex items-center gap-1 text-slate-600 relative">
                <button
                  type="button"
                  onClick={() => showToast('Status', 'All project conversations and deliverables are up to date', 'info')}
                  className="p-2 hover:bg-slate-200/80 rounded-full transition-colors"
                  title="Status"
                >
                  <CircleDot className="w-5 h-5 text-slate-600" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('talent')}
                  className="p-2 hover:bg-slate-200/80 rounded-full transition-colors"
                  title="New Chat"
                >
                  <Plus className="w-5 h-5 text-slate-600" />
                </button>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowSidebarMenu(!showSidebarMenu)}
                    className="p-2 hover:bg-slate-200/80 rounded-full transition-colors"
                    title="Menu"
                  >
                    <MoreVertical className="w-5 h-5 text-slate-600" />
                  </button>

                  {showSidebarMenu && (
                    <div className="absolute right-0 top-10 w-48 bg-white border border-slate-200 rounded-lg shadow-xl py-1 z-30 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setShowSidebarMenu(false);
                          navigate('projects');
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-100 text-slate-700 font-medium"
                      >
                        Browse Projects
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowSidebarMenu(false);
                          navigate('talent');
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-100 text-slate-700 font-medium"
                      >
                        Find Talent
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowSidebarMenu(false);
                          navigate(currentUser.role === 'client' ? 'dashboard-client' : 'dashboard-freelancer');
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-100 text-indigo-600 font-semibold border-t border-slate-100 flex items-center gap-1.5"
                      >
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>My Dashboard</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowSidebarMenu(false);
                          navigate('safety');
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-100 text-slate-700 font-medium"
                      >
                        Safety & Protection Rules
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Search & Filter Bar */}
            <div className="p-2.5 bg-white border-b border-slate-100 space-y-2">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search or start new chat"
                    className="w-full pl-9 pr-8 py-1.5 text-xs bg-slate-100/80 border-0 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-500 text-slate-800"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setThreadFilter(threadFilter === 'unread' ? 'all' : 'unread')}
                  className={`p-2 rounded-lg transition-colors shrink-0 ${
                    threadFilter === 'unread' 
                      ? 'bg-indigo-50 text-indigo-700' 
                      : 'hover:bg-slate-100 text-slate-500'
                  }`}
                  title="Filter unread chats"
                >
                  <Pin className="w-4 h-4 rotate-45" />
                </button>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] pb-0.5">
                <button
                  type="button"
                  onClick={() => setThreadFilter('all')}
                  className={`px-3 py-1 rounded-full font-medium transition-colors ${
                    threadFilter === 'all'
                      ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setThreadFilter('unread')}
                  className={`px-3 py-1 rounded-full font-medium transition-colors ${
                    threadFilter === 'unread'
                      ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  Unread
                </button>
                <button
                  type="button"
                  onClick={() => setThreadFilter('contracts')}
                  className={`px-3 py-1 rounded-full font-medium transition-colors ${
                    threadFilter === 'contracts'
                      ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  Contracts
                </button>
                <button
                  type="button"
                  onClick={() => setThreadFilter('review')}
                  className={`px-3 py-1 rounded-full font-medium transition-colors ${
                    threadFilter === 'review'
                      ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  Under Review
                </button>
              </div>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {filteredConversations.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                  <AlertCircle className="w-6 h-6 mx-auto text-slate-300" />
                  <p>No conversations found</p>
                  <button
                    type="button"
                    onClick={() => setThreadFilter('all')}
                    className="text-indigo-600 hover:underline font-semibold"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                filteredConversations.map((c) => {
                  const isCurrentClient = currentUser.role === 'client';
                  const rowOtherPartyName = isCurrentClient ? c.freelancerName : c.clientName;
                  const rowOtherPartyAvatar = isCurrentClient 
                    ? c.freelancerAvatar 
                    : (c.clientAvatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80');
                  const isActive = c.id === activeConversationId;
                  const contract = contracts.find(cnt => cnt.projectId === c.projectId);
                  const hasReview = contract?.milestones.some(m => m.status === 'submitted');

                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveConversationId(c.id)}
                      className={`w-full text-left px-3.5 py-3 transition-colors flex items-center gap-3 relative border-l-4 ${
                        isActive
                          ? 'bg-indigo-50/70 border-l-indigo-600'
                          : 'hover:bg-slate-50 border-l-transparent'
                      }`}
                    >
                      {/* Avatar */}
                      <div className="relative shrink-0">
                        <img
                          src={rowOtherPartyAvatar}
                          alt={rowOtherPartyName}
                          className="w-12 h-12 rounded-full object-cover border border-slate-200"
                        />
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                      </div>

                      {/* Chat Details */}
                      <div className="flex-1 min-w-0 pr-1">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <span className="font-semibold text-slate-900 text-sm truncate">
                            {rowOtherPartyName}
                          </span>
                          <span className="text-[11px] text-slate-400 shrink-0 font-normal">
                            {c.lastMessageTime}
                          </span>
                        </div>

                        {/* Project Subtitle */}
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-[11px] font-medium text-indigo-600 truncate">
                            {c.projectTitle}
                          </span>
                        </div>

                        {/* Last Message Snippet */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1 text-slate-500 text-xs truncate">
                            <CheckCheck className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span className="truncate">{c.lastMessage}</span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {hasReview && (
                              <span className="w-2 h-2 rounded-full bg-amber-500" title="Milestone review pending" />
                            )}
                            {(c.unreadCount || 0) > 0 && (
                              <span className="min-w-5 h-5 px-1.5 bg-indigo-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center font-mono">
                                {c.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* ============================================================ */}
          {/* 2. CENTER: ACTIVE CHAT PANE */}
          {/* ============================================================ */}
          <div className="flex-1 flex flex-col bg-slate-50 relative overflow-hidden">
            {activeConv ? (
              <>
                {/* Chat Header */}
                <div className="h-15 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 z-10 shadow-2xs">
                  <div 
                    onClick={() => setIsRightDrawerOpen(!isRightDrawerOpen)}
                    className="flex items-center gap-3 cursor-pointer select-none min-w-0 flex-1"
                  >
                    <div className="relative shrink-0">
                      <img
                        src={otherPartyAvatar}
                        alt={otherPartyName}
                        className="w-10 h-10 rounded-full object-cover border border-slate-300"
                      />
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="font-bold text-slate-900 text-sm truncate">
                          {otherPartyName}
                        </h2>
                        <span className="px-1.5 py-0.2 text-[9px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 rounded">
                          {isClient ? 'Freelancer' : (activeConv.clientCompany || 'Client')}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                        <span>online · Project: {activeConv.projectTitle}</span>
                      </p>
                    </div>
                  </div>

                  {/* Action Icons in Header */}
                  <div className="flex items-center gap-1 sm:gap-2 text-slate-600 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCallModal({ open: true, type: 'voice', name: otherPartyName, avatar: otherPartyAvatar })}
                      className="p-2 hover:bg-slate-200/80 rounded-full transition-colors text-slate-600"
                      title="Audio Call"
                    >
                      <Phone className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setCallModal({ open: true, type: 'video', name: otherPartyName, avatar: otherPartyAvatar })}
                      className="p-2 hover:bg-slate-200/80 rounded-full transition-colors text-slate-600"
                      title="Video Call"
                    >
                      <Video className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsChatSearchOpen(!isChatSearchOpen);
                        if (isChatSearchOpen) setChatSearchQuery('');
                      }}
                      className={`p-2 rounded-full transition-colors ${
                        isChatSearchOpen ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-200/80 text-slate-600'
                      }`}
                      title="Search messages"
                    >
                      <Search className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsRightDrawerOpen(!isRightDrawerOpen)}
                      className={`p-2 rounded-full transition-colors ${
                        isRightDrawerOpen ? 'bg-slate-200 text-slate-900' : 'hover:bg-slate-200/80 text-slate-600'
                      }`}
                      title="Contact info"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Optional In-Chat Search Bar */}
                {isChatSearchOpen && (
                  <div className="px-4 py-2 bg-white border-b border-slate-200 flex items-center gap-2 z-10 shadow-xs">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={chatSearchQuery}
                      onChange={(e) => setChatSearchQuery(e.target.value)}
                      placeholder="Search within this chat..."
                      className="flex-1 text-xs border-0 focus:outline-none focus:ring-0 text-slate-800"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsChatSearchOpen(false);
                        setChatSearchQuery('');
                      }}
                      className="p-1 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Pinned Milestone Action Bar */}
                {linkedContract && currentActiveMilestone && (
                  <div className="bg-indigo-50/80 text-slate-900 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs z-10 shadow-2xs border-b border-indigo-100">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                        <Lock className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 truncate">
                            {currentActiveMilestone.title}
                          </span>
                          <span className="font-mono font-bold text-indigo-700">
                            ₹{(currentActiveMilestone.amountPaise / 100).toLocaleString('en-IN')}
                          </span>
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-semibold uppercase ${
                            currentActiveMilestone.status === 'submitted'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : currentActiveMilestone.status === 'approved_released'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          }`}>
                            {currentActiveMilestone.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate">
                          Milestone budget secured in vault. Complete and approve to release payment.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {currentUser.role === 'freelancer' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSubmitMilestoneId(currentActiveMilestone.id);
                            setIsMilestoneSubmitModalOpen(true);
                          }}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                        >
                          <FolderArchive className="w-3.5 h-3.5" />
                          <span>Submit Work Package</span>
                        </button>
                      ) : (
                        <>
                          {currentActiveMilestone.status === 'submitted' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setRevisionMilestoneId(currentActiveMilestone.id);
                                  setIsRevisionModalOpen(true);
                                }}
                                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded text-xs transition-colors shadow-2xs"
                              >
                                Request Changes
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApproveMilestone(currentActiveMilestone.id)}
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-semibold text-xs transition-colors flex items-center gap-1 shadow-xs"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve & Release ₹{(currentActiveMilestone.amountPaise / 100).toLocaleString('en-IN')}</span>
                              </button>
                            </>
                          ) : (
                            <span className="text-[10px] text-slate-500 font-medium">
                              Awaiting Freelancer Deliverable
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Chat Canvas (STRICTLY CONTAINED INTERNAL SCROLL) */}
                <div 
                  ref={chatContainerRef}
                  className="flex-1 p-4 overflow-y-auto space-y-3 relative"
                  style={{
                    backgroundColor: '#f8fafc',
                    backgroundImage: `radial-gradient(#cbd5e1 1px, transparent 1px)`,
                    backgroundSize: '24px 24px'
                  }}
                >
                  {/* Predefined Starting Messages Popup (Shown at starting conversation, disappears after consumption) */}
                  {!isConversationConsumed && (
                    <div className="bg-white border border-indigo-200/90 rounded-xl p-4 shadow-md max-w-2xl mx-auto my-3 relative animate-in fade-in slide-in-from-top-2 duration-200">
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
                            <Sparkles className="w-4 h-4 text-indigo-600" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                                {currentUser.role === 'client' ? 'Client Quick-Start Messages' : 'Freelancer Quick-Start Messages'}
                              </h3>
                              <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100">
                                Starter Guide
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Pick a verified message to start your conversation with <span className="font-semibold text-slate-700">{otherPartyName}</span>.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleDismissStarterPopup}
                          className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Dismiss starter popup"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Predefined Messages List */}
                      <div className="space-y-2 pt-3 max-h-[300px] overflow-y-auto pr-1">
                        {starterMessages.map((item) => (
                          <div
                            key={item.id}
                            className="p-3 bg-slate-50/70 hover:bg-indigo-50/50 border border-slate-200/80 hover:border-indigo-300 rounded-lg transition-all text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 group cursor-pointer"
                            onClick={() => handleSelectStarterMessage(item.text, false)}
                          >
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/70 px-1.5 py-0.2 rounded font-mono">
                                  {item.badge}
                                </span>
                                <span className="font-semibold text-slate-900 text-xs">
                                  {item.title}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600 leading-relaxed">
                                "{item.text}"
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectStarterMessage(item.text, false);
                                }}
                                className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors"
                                title="Load into message input"
                              >
                                Use Draft
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectStarterMessage(item.text, true);
                                }}
                                className="px-2.5 py-1 text-[11px] font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center gap-1 shadow-2xs"
                                title="Send immediately"
                              >
                                <span>Send</span>
                                <Send className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Bottom Hint Message */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <span className="text-amber-600 font-bold">💡 Hint:</span>
                          <span>Selecting or sending a message consumes this starter guide. This popup and hint will not appear again.</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleDismissStarterPopup}
                          className="text-[11px] font-medium text-slate-500 hover:text-slate-800 underline shrink-0"
                        >
                          I'll type my own
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Date Divider Pill */}
                  <div className="flex justify-center my-3">
                    <span className="px-3 py-1 rounded-md bg-white shadow-2xs text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                      Today
                    </span>
                  </div>

                  {/* Messages Stream */}
                  {activeMessages.map((msg) => {
                    const isMe = msg.senderId === currentUser.id;
                    const isSystem = msg.senderRole === 'system';

                    if (isSystem) {
                      return (
                        <div key={msg.id} className="flex justify-center my-2">
                          <div className="max-w-md px-3 py-2 bg-white/95 border border-slate-200 rounded-xl text-center text-xs text-slate-700 shadow-2xs space-y-1">
                            <div className="flex items-center justify-center gap-1 font-semibold text-indigo-900 text-[11px]">
                              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                              <span>System Notice</span>
                            </div>
                            <p className="text-[11px]">{msg.text}</p>
                            <span className="text-[10px] text-slate-400 block">{msg.timestamp}</span>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}
                      >
                        <div className="max-w-[85%] sm:max-w-[72%] relative">
                          {/* Bubble */}
                          <div
                            className={`p-3 text-xs leading-relaxed shadow-xs relative transition-all ${
                              isMe
                                ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-none'
                                : 'bg-white text-slate-900 rounded-2xl rounded-tl-none border border-slate-200/80'
                            }`}
                          >
                            {!isMe && (
                              <div className="font-bold text-[11px] text-indigo-600 mb-1">
                                {msg.senderName}
                              </div>
                            )}

                            <div className={`whitespace-pre-wrap font-sans ${isMe ? 'text-white' : 'text-slate-900'}`}>
                              {msg.text}
                            </div>

                            {/* Audio Memo */}
                            {msg.attachmentName?.includes('.m4a') && (
                              <div className={`mt-2 p-2 rounded-xl flex items-center gap-3 ${
                                isMe ? 'bg-indigo-700/80' : 'bg-slate-100'
                              }`}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isPlayingVoice === msg.id) {
                                      setIsPlayingVoice(null);
                                    } else {
                                      setIsPlayingVoice(msg.id);
                                    }
                                  }}
                                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                    isMe 
                                      ? 'bg-white text-indigo-600 hover:bg-slate-100' 
                                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                  }`}
                                >
                                  {isPlayingVoice === msg.id ? (
                                    <Pause className={`w-4 h-4 ${isMe ? 'fill-indigo-600' : 'fill-white'}`} />
                                  ) : (
                                    <Play className={`w-4 h-4 translate-x-0.5 ${isMe ? 'fill-indigo-600' : 'fill-white'}`} />
                                  )}
                                </button>

                                <div className="flex-1">
                                  <div className="flex items-center gap-0.5 h-4 mb-1">
                                    {[40, 70, 30, 90, 60, 80, 50, 100, 75, 45, 95, 35, 65, 85, 30, 70, 50].map((h, i) => (
                                      <span
                                        key={i}
                                        className={`w-1 rounded-full transition-all ${
                                          isPlayingVoice === msg.id && i * 6 <= voiceProgress
                                            ? isMe ? 'bg-white' : 'bg-indigo-600'
                                            : isMe ? 'bg-indigo-400' : 'bg-slate-300'
                                        }`}
                                        style={{ height: `${h}%` }}
                                      />
                                    ))}
                                  </div>
                                  <div className={`flex items-center justify-between text-[10px] font-mono ${
                                    isMe ? 'text-indigo-200' : 'text-slate-500'
                                  }`}>
                                    <span>{isPlayingVoice === msg.id ? `0:${Math.floor((voiceProgress / 100) * 38).toString().padStart(2, '0')}` : '0:38'}</span>
                                    <span>Voice memo</span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Milestone Submission Card */}
                            {msg.milestonePayload && (
                              <div className={`mt-2.5 p-3 rounded-xl border space-y-2 ${
                                isMe ? 'bg-indigo-700/80 border-indigo-400 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                              }`}>
                                <div className={`flex items-center justify-between gap-2 border-b pb-1.5 ${
                                  isMe ? 'border-indigo-500' : 'border-slate-200/80'
                                }`}>
                                  <span className={`font-bold flex items-center gap-1.5 text-xs ${
                                    isMe ? 'text-white' : 'text-slate-900'
                                  }`}>
                                    <FolderArchive className={`w-4 h-4 ${isMe ? 'text-indigo-200' : 'text-indigo-600'}`} />
                                    <span>Milestone Deliverable</span>
                                  </span>
                                  <span className={`font-mono font-bold ${
                                    isMe ? 'text-indigo-200' : 'text-indigo-600'
                                  }`}>
                                    ₹{(msg.milestonePayload.amountPaise / 100).toLocaleString('en-IN')}
                                  </span>
                                </div>

                                <div className="text-[11px] space-y-0.5">
                                  <span className={`font-semibold ${isMe ? 'text-white' : 'text-slate-800'}`}>
                                    {msg.milestonePayload.milestoneTitle}
                                  </span>
                                  <p className={`italic ${isMe ? 'text-indigo-100' : 'text-slate-600'}`}>
                                    "{msg.milestonePayload.deliverableNotes}"
                                  </p>
                                </div>

                                {msg.milestonePayload.deliverableUrl && (
                                  <a
                                    href={msg.milestonePayload.deliverableUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex items-center gap-1 text-[11px] font-semibold underline break-all ${
                                      isMe ? 'text-white hover:text-indigo-100' : 'text-indigo-600 hover:text-indigo-800'
                                    }`}
                                  >
                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                    <span>{msg.milestonePayload.deliverableUrl}</span>
                                  </a>
                                )}

                                {currentUser.role === 'client' && linkedContract && (
                                  <div className={`pt-2 border-t flex items-center justify-between gap-2 ${
                                    isMe ? 'border-indigo-500' : 'border-slate-200/80'
                                  }`}>
                                    <button
                                      type="button"
                                      onClick={() => handleApproveMilestone(msg.milestonePayload!.milestoneId)}
                                      className="px-3 py-1 bg-white text-indigo-900 hover:bg-slate-100 rounded font-bold text-xs transition-colors flex items-center gap-1 shadow-xs"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                                      <span>Release Payment</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setRevisionMilestoneId(msg.milestonePayload!.milestoneId);
                                        setIsRevisionModalOpen(true);
                                      }}
                                      className={`text-xs underline ${isMe ? 'text-indigo-200 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
                                    >
                                      Request Revision
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Code Snippet Box */}
                            {msg.codeSnippet && (
                              <div className="mt-2 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-200 font-mono text-[11px]">
                                <div className="px-3 py-1 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-slate-400">
                                  <div className="flex items-center gap-1.5">
                                    <Terminal className="w-3 h-3 text-indigo-400" />
                                    <span className="font-semibold text-slate-300">{msg.codeSnippet.filename || 'snippet'}</span>
                                    <span className="text-[10px] text-slate-500 uppercase">({msg.codeSnippet.language})</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyCode(msg.codeSnippet!.code, msg.id)}
                                    className="flex items-center gap-1 hover:text-white transition-colors"
                                  >
                                    {isCopiedCode === msg.id ? (
                                      <>
                                        <Check className="w-3 h-3 text-indigo-400" />
                                        <span className="text-indigo-400 text-[10px]">Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3" />
                                        <span className="text-[10px]">Copy</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                                <pre className="p-2.5 overflow-x-auto text-slate-100 leading-relaxed max-h-56">
                                  <code>{msg.codeSnippet.code}</code>
                                </pre>
                              </div>
                            )}

                            {/* Attachments Card List with In-Conversation Previewer */}
                            {msg.attachments && msg.attachments.length > 0 ? (
                              <div className="space-y-2 mt-2">
                                {msg.attachments.map((att, idx) => {
                                  const isImg = att.type === 'image' || 
                                    /\.(png|jpe?g|webp|gif|svg)$/i.test(att.name) || 
                                    (att.url && (att.url.endsWith('.png') || att.url.endsWith('.jpg') || att.url.endsWith('.jpeg') || att.url.endsWith('.webp')));

                                  if (isImg) {
                                    return (
                                      <div
                                        key={idx}
                                        onClick={() => openPreviewerForAttachment(att, msg.attachments, msg.senderName, msg.timestamp)}
                                        className="group relative rounded-xl overflow-hidden border border-slate-200/90 bg-slate-900/5 cursor-pointer shadow-xs hover:shadow-md transition-all select-none"
                                      >
                                        <div className="relative aspect-video max-h-56 w-full overflow-hidden bg-slate-800">
                                          <img
                                            src={att.url || att.previewUrl || '/assets/aistudio/image_2428b52a.png'}
                                            alt={att.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            onError={(e) => {
                                              // Fallback if custom image fails to load
                                              (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/image_2428b52a.png';
                                            }}
                                          />
                                          {/* Hover Preview Overlay */}
                                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                            <span className="px-3 py-1.5 rounded-lg bg-white/90 text-slate-900 text-xs font-semibold shadow-lg flex items-center gap-1.5 backdrop-blur-xs">
                                              <Eye className="w-3.5 h-3.5 text-indigo-600" />
                                              <span>Preview Image</span>
                                            </span>
                                          </div>
                                        </div>

                                        {/* Bottom Caption Bar */}
                                        <div className={`p-2 flex items-center justify-between text-xs ${
                                          isMe ? 'bg-indigo-900/90 text-white' : 'bg-white/95 text-slate-900'
                                        }`}>
                                          <div className="truncate mr-2">
                                            <span className="font-semibold block truncate text-[11px]">{att.name}</span>
                                            <span className={`text-[10px] font-mono block ${isMe ? 'text-indigo-200' : 'text-slate-500'}`}>{att.size}</span>
                                          </div>
                                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                                            <button
                                              type="button"
                                              onClick={() => openPreviewerForAttachment(att, msg.attachments, msg.senderName, msg.timestamp)}
                                              className={`p-1 rounded transition-colors ${
                                                isMe ? 'hover:bg-indigo-800 text-indigo-100' : 'hover:bg-slate-100 text-slate-600'
                                              }`}
                                              title="Preview Image"
                                            >
                                              <Eye className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => simulateDownload(att.name, att.url)}
                                              className={`p-1 rounded transition-colors ${
                                                isMe ? 'hover:bg-indigo-800 text-indigo-100' : 'hover:bg-slate-100 text-slate-600'
                                              }`}
                                              title="Download"
                                            >
                                              <Download className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  }

                                  return (
                                    <div
                                      key={idx}
                                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 text-xs transition-all ${
                                        isMe ? 'bg-indigo-700/80 border-indigo-500/80 text-white' : 'bg-slate-50/90 hover:bg-white border-slate-200 text-slate-900 shadow-2xs'
                                      }`}
                                    >
                                      <div
                                        onClick={() => openPreviewerForAttachment(att, msg.attachments, msg.senderName, msg.timestamp)}
                                        className="flex items-center gap-2.5 truncate cursor-pointer flex-1 group"
                                        title="Click to preview file"
                                      >
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-[10px] shrink-0 font-mono shadow-2xs ${
                                          isMe ? 'bg-indigo-900/90 text-white' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                        }`}>
                                          {att.extension || att.type.slice(0, 3).toUpperCase()}
                                        </div>
                                        <div className="truncate">
                                          <span className={`font-semibold truncate block group-hover:underline ${isMe ? 'text-white' : 'text-slate-900'}`}>
                                            {att.name}
                                          </span>
                                          <div className="flex items-center gap-1.5 text-[10px]">
                                            <span className={`font-mono ${isMe ? 'text-indigo-200' : 'text-slate-500'}`}>{att.size}</span>
                                            <span className={isMe ? 'text-indigo-300' : 'text-slate-300'}>·</span>
                                            <span className={`inline-flex items-center gap-0.5 font-medium ${isMe ? 'text-indigo-200' : 'text-indigo-600'}`}>
                                              <Eye className="w-2.5 h-2.5" /> Preview
                                            </span>
                                          </div>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() => openPreviewerForAttachment(att, msg.attachments, msg.senderName, msg.timestamp)}
                                          className={`p-1.5 rounded-md transition-colors ${
                                            isMe ? 'text-white hover:bg-indigo-800/60' : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
                                          }`}
                                          title="Preview File"
                                        >
                                          <Eye className="w-3.5 h-3.5" />
                                        </button>

                                        {att.url && !att.url.startsWith('/') ? (
                                          <a
                                            href={att.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`p-1.5 rounded-md transition-colors ${
                                              isMe ? 'text-white hover:bg-indigo-800/60' : 'text-slate-600 hover:bg-slate-100'
                                            }`}
                                            title="Open External Link"
                                          >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                          </a>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => simulateDownload(att.name, att.url)}
                                            className={`p-1.5 rounded-md transition-colors ${
                                              isMe ? 'text-white hover:bg-indigo-800/60' : 'text-slate-600 hover:bg-slate-100'
                                            }`}
                                            title="Download File"
                                          >
                                            <Download className="w-3.5 h-3.5" />
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : msg.attachmentName && !msg.attachmentName.includes('.m4a') ? (
                              <div className={`mt-2 p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                                isMe ? 'bg-indigo-700/80 border-indigo-500/80 text-white' : 'border-slate-200 bg-slate-50/90'
                              }`}>
                                <div
                                  onClick={() => openPreviewerForAttachment({
                                    name: msg.attachmentName!,
                                    size: msg.attachmentSize || '2.8 MB',
                                    type: msg.attachmentType || 'document',
                                    url: msg.attachmentUrl
                                  }, undefined, msg.senderName, msg.timestamp)}
                                  className="flex items-center gap-2 truncate cursor-pointer flex-1 group"
                                  title="Click to preview file"
                                >
                                  <FileText className={`w-4 h-4 shrink-0 ${isMe ? 'text-white' : 'text-indigo-600'}`} />
                                  <div className="truncate">
                                    <span className={`truncate font-semibold block group-hover:underline ${isMe ? 'text-white' : 'text-slate-900'}`}>
                                      {msg.attachmentName}
                                    </span>
                                    <span className={`text-[10px] font-mono block ${isMe ? 'text-indigo-200' : 'text-slate-500'}`}>
                                      {msg.attachmentSize || 'Document'} · Click to preview
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openPreviewerForAttachment({
                                      name: msg.attachmentName!,
                                      size: msg.attachmentSize || '2.8 MB',
                                      type: msg.attachmentType || 'document',
                                      url: msg.attachmentUrl
                                    }, undefined, msg.senderName, msg.timestamp)}
                                    className={`p-1.5 rounded ${isMe ? 'text-white hover:bg-indigo-800/60' : 'text-slate-600 hover:bg-slate-100'}`}
                                    title="Preview File"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => simulateDownload(msg.attachmentName!, msg.attachmentUrl)}
                                    className={`p-1.5 rounded ${isMe ? 'text-white hover:bg-indigo-800/60' : 'text-slate-600 hover:bg-slate-100'}`}
                                    title="Download File"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ) : null}

                            {/* Timestamp and Blue Checkmarks */}
                            <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] font-normal ${
                              isMe ? 'text-indigo-200' : 'text-slate-400'
                            }`}>
                              <span>{msg.timestamp.split(' at ')[1] || msg.timestamp}</span>
                              {isMe && (
                                <CheckCheck className="w-3.5 h-3.5 text-white" />
                              )}
                            </div>
                          </div>

                          {/* Floating Reactions Bar on Bubble */}
                          <div className={`flex items-center gap-1 mt-0.5 px-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                            {msg.reactions && msg.reactions.map((r, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => toggleMessageReaction(msg.id, r.emoji)}
                                className="px-1.5 py-0.5 rounded-full text-[10px] bg-white border border-slate-200 shadow-2xs flex items-center gap-1 font-mono transition-transform hover:scale-105"
                              >
                                <span>{r.emoji}</span>
                                <span className="font-semibold text-slate-700">{r.count}</span>
                              </button>
                            ))}

                            {/* Quick Add Reaction Pop-button on Hover */}
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5 bg-white border border-slate-200 rounded-full px-1.5 py-0.5 shadow-xs">
                              {['👍', '❤️', '👏', '🚀', '🎉'].map((emoji) => (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={() => toggleMessageReaction(msg.id, emoji)}
                                  className="hover:scale-125 transition-transform text-xs p-0.5"
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Composer Bar */}
                <div className="bg-slate-50 border-t border-slate-200 p-2 sm:p-3 space-y-2 z-10 shrink-0 select-none">
                  {/* Staged attachments preview */}
                  {stagedAttachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 p-2 bg-indigo-50 border border-indigo-200 rounded-lg text-xs">
                      <span className="font-semibold text-indigo-900 flex items-center gap-1 text-[11px]">
                        <Paperclip className="w-3 h-3" />
                        <span>Ready to Send ({stagedAttachments.length}):</span>
                      </span>
                      {stagedAttachments.map((att, idx) => (
                        <span 
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-white rounded border border-indigo-200 text-indigo-900 text-[11px] font-mono shadow-2xs group"
                        >
                          <button
                            type="button"
                            onClick={() => openPreviewerForAttachment(att, stagedAttachments, currentUser?.name, 'Just now')}
                            className="flex items-center gap-1 hover:text-indigo-600 truncate max-w-[150px]"
                            title="Preview file before sending"
                          >
                            <Eye className="w-3 h-3 text-indigo-500 shrink-0" />
                            <span className="truncate">{att.name}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setStagedAttachments(prev => prev.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-rose-600 font-bold ml-0.5"
                            title="Remove attachment"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Starting Hint Message Strip (Shown at starting conversation, disappears after consumption) */}
                  {!isConversationConsumed && (
                    <div className="flex items-center justify-between px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-900 animate-in fade-in duration-200">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-amber-700">💡 Starting Conversation Hint:</span>
                        <span>Pick a predefined message from the guide above or type below. Once you start chatting, this hint and popup disappear.</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleDismissStarterPopup}
                        className="text-amber-700 hover:text-amber-950 font-bold text-xs px-1"
                        title="Dismiss hint"
                      >
                        ×
                      </button>
                    </div>
                  )}

                  {/* Main Input Row */}
                  <div className="flex items-center gap-2 relative">
                    {/* On-Demand Templates Button */}
                    <button
                      type="button"
                      onClick={() => setShowTemplatesModal(true)}
                      className="p-2 rounded-full text-slate-600 hover:bg-slate-200 transition-colors shrink-0"
                      title="Quick Message Templates"
                    >
                      <Sparkles className="w-5 h-5 text-indigo-600" />
                    </button>

                    {/* Emoji Button & Popover */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setShowEmojiPicker(!showEmojiPicker);
                          setShowAttachMenu(false);
                        }}
                        className={`p-2 rounded-full transition-colors ${
                          showEmojiPicker ? 'bg-slate-300 text-slate-900' : 'text-slate-600 hover:bg-slate-200'
                        }`}
                        title="Emojis"
                      >
                        <Smile className="w-5 h-5" />
                      </button>

                      {showEmojiPicker && (
                        <div className="absolute bottom-12 left-0 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-30 space-y-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Frequently Used</span>
                          <div className="grid grid-cols-7 gap-1.5 text-lg">
                            {commonEmojis.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => {
                                  setInputText(prev => prev + emoji);
                                }}
                                className="hover:scale-125 transition-transform p-1 rounded hover:bg-slate-100"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Attachment Popover Menu */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setShowAttachMenu(!showAttachMenu);
                          setShowEmojiPicker(false);
                        }}
                        className={`p-2 rounded-full transition-colors ${
                          showAttachMenu ? 'bg-slate-300 text-slate-900' : 'text-slate-600 hover:bg-slate-200'
                        }`}
                        title="Attach"
                      >
                        <Paperclip className="w-5 h-5" />
                      </button>

                      {showAttachMenu && (
                        <div className="absolute bottom-12 left-0 w-56 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-30 space-y-1 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              setShowAttachMenu(false);
                              setIsAttachModalOpen(true);
                            }}
                            className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 text-slate-800 font-medium transition-colors"
                          >
                            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center">
                              <FileText className="w-4 h-4" />
                            </div>
                            <span>Document / File</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setShowAttachMenu(false);
                              setIsCodeModalOpen(true);
                            }}
                            className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 text-slate-800 font-medium transition-colors"
                          >
                            <div className="w-8 h-8 rounded-full bg-slate-900 text-slate-100 flex items-center justify-center">
                              <Code className="w-4 h-4" />
                            </div>
                            <span>Code Snippet</span>
                          </button>

                          {currentUser.role === 'freelancer' && linkedContract && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowAttachMenu(false);
                                setSubmitMilestoneId(currentActiveMilestone?.id || '');
                                setIsMilestoneSubmitModalOpen(true);
                              }}
                              className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 text-slate-800 font-medium transition-colors"
                            >
                              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center">
                                <FolderArchive className="w-4 h-4" />
                              </div>
                              <span>Deliverable Package</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Input Field */}
                    <div className="flex-1 bg-white rounded-lg px-3 py-2 border border-slate-200 shadow-2xs focus-within:ring-1 focus-within:ring-indigo-500">
                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSend();
                          }
                        }}
                        placeholder="Type a message"
                        className="w-full text-xs text-slate-800 placeholder-slate-400 bg-transparent border-0 focus:outline-none focus:ring-0 p-0"
                      />
                    </div>

                    {/* Mic / Send Button */}
                    {inputText.trim() || stagedAttachments.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => handleSend()}
                        className="w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-transform active:scale-95 shadow-xs shrink-0"
                        title="Send Message"
                      >
                        <Send className="w-4 h-4 translate-x-0.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendVoiceNote}
                        className="w-10 h-10 rounded-full bg-white hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors shadow-2xs border border-slate-200 shrink-0"
                        title="Send Voice Memo"
                      >
                        <Mic className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-3">
                <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <MessageSquare className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-800">Messages</h3>
                <p className="text-xs max-w-sm text-slate-500">
                  Select a chat on the left to start messaging, share project files, and review milestone deliverables.
                </p>
              </div>
            )}
          </div>

          {/* ============================================================ */}
          {/* 3. RIGHT PANEL: CONTACT & PROJECT DRAWER */}
          {/* ============================================================ */}
          {isRightDrawerOpen && activeConv && (
            <div className="w-[320px] sm:w-[360px] border-l border-slate-200 bg-slate-50 flex flex-col shrink-0 overflow-hidden animate-in slide-in-from-right duration-200 select-none">
              {/* Drawer Header */}
              <div className="h-15 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsRightDrawerOpen(false)}
                    className="p-1.5 hover:bg-slate-200 rounded-full transition-colors text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <span className="font-semibold text-slate-900 text-sm">Contact info</span>
                </div>
              </div>

              {/* Drawer Body Scroll */}
              <div className="flex-1 overflow-y-auto space-y-3 p-3">
                {/* Profile Showcase Card */}
                <div className="bg-white rounded-lg p-5 text-center border border-slate-200/80 shadow-2xs space-y-3">
                  <img
                    src={otherPartyAvatar}
                    alt={otherPartyName}
                    className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-indigo-500"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{otherPartyName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {isClient ? 'Verified Indian Freelancer' : (activeConv.clientCompany || 'Client Partner')}
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setCallModal({ open: true, type: 'voice', name: otherPartyName, avatar: otherPartyAvatar })}
                      className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Audio</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCallModal({ open: true, type: 'video', name: otherPartyName, avatar: otherPartyAvatar })}
                      className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Video className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Video</span>
                    </button>
                  </div>
                </div>

                {/* Sub-Tabs: Media / Milestones / Contract */}
                <div className="bg-white rounded-lg p-1 border border-slate-200 grid grid-cols-3 gap-1 text-[11px] font-semibold text-slate-600">
                  <button
                    type="button"
                    onClick={() => setDrawerTab('overview')}
                    className={`py-1.5 rounded text-center transition-all ${
                      drawerTab === 'overview' ? 'bg-indigo-600 text-white shadow-2xs' : 'hover:text-slate-900'
                    }`}
                  >
                    Files ({sharedResources.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('milestones')}
                    className={`py-1.5 rounded text-center transition-all ${
                      drawerTab === 'milestones' ? 'bg-indigo-600 text-white shadow-2xs' : 'hover:text-slate-900'
                    }`}
                  >
                    Milestones
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('resources')}
                    className={`py-1.5 rounded text-center transition-all ${
                      drawerTab === 'resources' ? 'bg-indigo-600 text-white shadow-2xs' : 'hover:text-slate-900'
                    }`}
                  >
                    Contract
                  </button>
                </div>

                {/* Tab 1: Shared Files & Media */}
                {drawerTab === 'overview' && (
                  <div className="bg-white rounded-lg p-3 border border-slate-200 space-y-2 text-xs">
                    <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block">
                      Media, Links and Docs
                    </span>

                    {sharedResources.length === 0 ? (
                      <p className="text-slate-400 text-xs py-4 text-center">No media or documents shared yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {sharedResources.map((res, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-indigo-200 transition-colors flex items-center justify-between gap-2 group"
                          >
                            <div 
                              onClick={() => {
                                const list = sharedResources.map(r => ({
                                  name: r.name,
                                  size: r.size,
                                  type: r.type,
                                  url: r.url,
                                  previewUrl: r.url && (r.url.startsWith('/') || r.url.startsWith('http')) ? r.url : undefined,
                                  extension: r.extension || r.name.split('.').pop()?.toUpperCase(),
                                  senderName: r.sender,
                                  timestamp: r.timestamp,
                                  checksum: r.checksum
                                }));
                                setPreviewFiles(list);
                                setPreviewInitialIndex(idx);
                                setIsPreviewOpen(true);
                              }}
                              className="flex items-center gap-2 truncate cursor-pointer flex-1"
                              title="Click to preview file"
                            >
                              <div className="w-7 h-7 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] font-mono shrink-0">
                                {res.extension || res.type.slice(0, 3).toUpperCase()}
                              </div>
                              <div className="truncate">
                                <span className="font-semibold text-slate-800 truncate block text-[11px] group-hover:text-indigo-600 transition-colors">
                                  {res.name}
                                </span>
                                <span className="text-[10px] text-slate-400 block font-mono">{res.size}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  const list = sharedResources.map(r => ({
                                    name: r.name,
                                    size: r.size,
                                    type: r.type,
                                    url: r.url,
                                    previewUrl: r.url && (r.url.startsWith('/') || r.url.startsWith('http')) ? r.url : undefined,
                                    extension: r.extension || r.name.split('.').pop()?.toUpperCase(),
                                    senderName: r.sender,
                                    timestamp: r.timestamp,
                                    checksum: r.checksum
                                  }));
                                  setPreviewFiles(list);
                                  setPreviewInitialIndex(idx);
                                  setIsPreviewOpen(true);
                                }}
                                className="p-1 text-slate-400 hover:text-indigo-600 transition-colors rounded"
                                title="Preview file"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {res.url && !res.url.startsWith('/') ? (
                                <a
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 text-indigo-600 hover:text-indigo-800"
                                  title="Open external link"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => simulateDownload(res.name, res.url)}
                                  className="p-1 text-indigo-600 hover:text-indigo-800"
                                  title="Download"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 2: Project Milestones Roadmap */}
                {drawerTab === 'milestones' && (
                  <div className="bg-white rounded-lg p-3 border border-slate-200 space-y-2.5 text-xs">
                    <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block">
                      Contract Roadmap
                    </span>

                    {linkedContract ? (
                      <div className="space-y-2">
                        <div className="p-2.5 bg-indigo-50 border border-indigo-100 text-slate-900 rounded-lg">
                          <span className="text-[10px] text-slate-500 block">Total Contract Value</span>
                          <span className="text-base font-bold font-mono text-indigo-700">
                            ₹{(linkedContract.totalAmountPaise / 100).toLocaleString('en-IN')}
                          </span>
                        </div>

                        {linkedContract.milestones.map((m, idx) => (
                          <div key={m.id} className="p-2.5 rounded-lg border border-slate-200 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-800 text-[11px]">
                                {idx + 1}. {m.title}
                              </span>
                              <span className="font-mono font-bold text-slate-900">
                                ₹{(m.amountPaise / 100).toLocaleString('en-IN')}
                              </span>
                            </div>
                            <span className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-semibold uppercase ${
                              m.status === 'approved_released'
                                ? 'bg-indigo-50 text-indigo-700'
                                : m.status === 'submitted'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}>
                              {m.status.replace('_', ' ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400 py-3 text-center">No active contract found.</p>
                    )}
                  </div>
                )}

                {/* Tab 3: Contract & Payment Terms */}
                {drawerTab === 'resources' && (
                  <div className="bg-white rounded-lg p-3 border border-slate-200 space-y-3 text-xs">
                    <div className="flex items-center gap-2 text-slate-900 font-bold">
                      <ShieldCheck className="w-4 h-4 text-indigo-600" />
                      <span>Contract & Payment Terms</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed text-[11px]">
                      Milestone payments are held in protected vault until deliverables are submitted, reviewed, and approved. Releases are paid directly to verified accounts.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* SIMULATED CALL MODAL */}
      {/* ============================================================ */}
      {callModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-2xl max-w-sm w-full p-6 text-center space-y-6 shadow-2xl border border-slate-800 animate-in fade-in zoom-in-95 duration-150">
            <div className="space-y-1">
              <span className="text-xs uppercase font-mono tracking-wider text-indigo-400 flex items-center justify-center gap-1.5">
                <Phone className="w-3 h-3" />
                <span>{callModal.type === 'voice' ? 'Voice Call' : 'Video Call'}</span>
              </span>
              <h3 className="text-lg font-bold">{callModal.name}</h3>
              <p className="text-xs text-slate-400">Ringing...</p>
            </div>

            <div className="relative w-28 h-28 mx-auto">
              <img
                src={callModal.avatar}
                alt={callModal.name}
                className="w-full h-full rounded-full object-cover border-4 border-indigo-500 shadow-xl"
              />
              <span className="absolute inset-0 rounded-full border-2 border-indigo-400 animate-ping opacity-30" />
            </div>

            <div className="flex items-center justify-center gap-4 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setCallMuted(!callMuted)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  callMuted ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
                title={callMuted ? 'Unmute' : 'Mute'}
              >
                {callMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setCallModal(null);
                  showToast('Call Ended', 'Call was disconnected', 'info');
                }}
                className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
                title="End Call"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 1: ATTACH DOCUMENT / RESOURCE */}
      {/* ============================================================ */}
      {isAttachModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Share Document / Resource</h3>
              </div>
              <button 
                type="button"
                onClick={() => setIsAttachModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Resource Type</label>
              <div className="grid grid-cols-4 gap-1.5 font-medium">
                {(['document', 'archive', 'link', 'image'] as MessageAttachmentType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setAttachType(t)}
                    className={`py-1.5 px-2 rounded-lg border text-center capitalize transition-colors ${
                      attachType === t ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-bold' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">File / Resource Name</label>
              <input
                type="text"
                value={attachName}
                onChange={(e) => setAttachName(e.target.value)}
                placeholder="e.g. Architecture-Specs-v2.pdf"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">External Link / Figma / Drive (Optional)</label>
              <input
                type="text"
                value={attachUrl}
                onChange={(e) => setAttachUrl(e.target.value)}
                placeholder="https://figma.com/@file/... or https://github.com/..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">File Size</label>
              <select
                value={attachSize}
                onChange={(e) => setAttachSize(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
              >
                <option value="1.8 MB">1.8 MB</option>
                <option value="4.2 MB">4.2 MB</option>
                <option value="14.5 MB">14.5 MB</option>
                <option value="36.0 MB">36.0 MB (High-Res Package)</option>
              </select>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAttachModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddAttachment}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-xs"
              >
                Stage Attachment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 2: SHARE CODE SNIPPET */}
      {/* ============================================================ */}
      {isCodeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Share Formatted Code Snippet</h3>
              </div>
              <button 
                type="button"
                onClick={() => setIsCodeModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Language</label>
                <select
                  value={codeLang}
                  onChange={(e) => setCodeLang(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                >
                  <option value="typescript">TypeScript</option>
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="dart">Dart / Flutter</option>
                  <option value="sql">SQL / Postgres</option>
                  <option value="yaml">YAML / Docker</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">File Name</label>
                <input
                  type="text"
                  value={codeFilename}
                  onChange={(e) => setCodeFilename(e.target.value)}
                  placeholder="e.g. webhookHandler.ts"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Code</label>
              <textarea
                rows={8}
                value={codeContent}
                onChange={(e) => setCodeContent(e.target.value)}
                placeholder="// Paste code snippet here..."
                className="w-full p-3 font-mono text-[11px] bg-slate-950 text-slate-100 border border-slate-800 rounded-lg focus:ring-1 focus:ring-indigo-500 resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsCodeModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendCodeSnippet}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-xs"
              >
                Send Code
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 3: SUBMIT MILESTONE DELIVERABLE PACKAGE */}
      {/* ============================================================ */}
      {isMilestoneSubmitModalOpen && linkedContract && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FolderArchive className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Official Milestone Handover</h3>
                  <p className="text-[11px] text-slate-500">Submits work for client review and release</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsMilestoneSubmitModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Milestone</label>
              <select
                value={submitMilestoneId}
                onChange={(e) => setSubmitMilestoneId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white font-medium"
              >
                {linkedContract.milestones.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} — ₹{(m.amountPaise / 100).toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">
                Deliverable Repo or Staging URL <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={submitDeliverableUrl}
                onChange={(e) => setSubmitDeliverableUrl(e.target.value)}
                placeholder="https://staging.myapp.in or https://github.com/..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Archive ZIP Package Name</label>
              <input
                type="text"
                value={submitFileName}
                onChange={(e) => setSubmitFileName(e.target.value)}
                placeholder="e.g. project-deliverable-v1.zip"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Verification Notes</label>
              <textarea
                rows={4}
                value={submitNotes}
                onChange={(e) => setSubmitNotes(e.target.value)}
                placeholder="Explain what was accomplished and how the client can verify deliverables..."
                className="w-full p-3 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsMilestoneSubmitModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleMilestoneSubmit}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-xs flex items-center gap-1.5"
              >
                <FolderArchive className="w-4 h-4" />
                <span>Submit Deliverable Package</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 4: REQUEST REVISION */}
      {/* ============================================================ */}
      {isRevisionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <h3 className="font-bold text-slate-900 text-sm">Request Deliverable Revision</h3>
              </div>
              <button 
                type="button"
                onClick={() => setIsRevisionModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-600 leading-relaxed">
              Describe specific items or fixes required before approving the milestone payment.
            </p>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Revision Notes</label>
              <textarea
                rows={5}
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                placeholder="1. Please fix responsive spacing on mobile...&#10;2. Add unit test coverage for refund flow..."
                className="w-full p-3 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsRevisionModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRequestRevision}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg shadow-xs"
              >
                Send Revision Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 5: ON-DEMAND TEMPLATES MODAL */}
      {/* ============================================================ */}
      {showTemplatesModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {currentUser.role === 'client' ? 'Client Message Templates' : 'Freelancer Message Templates'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Quick-reply templates tailored for Indian project contracts & milestone communication
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowTemplatesModal(false)} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {starterMessages.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-300 rounded-xl transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/70 px-2 py-0.5 rounded font-mono">
                      {item.badge}
                    </span>
                    <span className="font-semibold text-slate-900 text-xs">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    "{item.text}"
                  </p>
                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-200/50">
                    <button
                      type="button"
                      onClick={() => {
                        setInputText(item.text);
                        setShowTemplatesModal(false);
                      }}
                      className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-medium transition-colors"
                    >
                      Insert into Input
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (activeConv) {
                          sendMessage(activeConv.id, item.text);
                          setTimeout(() => scrollToBottomInternal('smooth'), 50);
                        }
                        setShowTemplatesModal(false);
                      }}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-semibold transition-colors flex items-center gap-1 shadow-2xs"
                    >
                      <span>Send Now</span>
                      <Send className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-[11px] text-slate-500">
              <span>Account: {currentUser.name} ({currentUser.role})</span>
              <button
                type="button"
                onClick={() => setShowTemplatesModal(false)}
                className="px-3 py-1 text-slate-600 hover:text-slate-900 rounded-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Universal In-Conversation File Previewer Modal */}
      <FilePreviewerModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        files={previewFiles}
        initialIndex={previewInitialIndex}
      />
    </div>
  );
};
