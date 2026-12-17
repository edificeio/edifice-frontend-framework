import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: {
        'tiptap.toolbar.picture': 'Add image',
        'tiptap.toolbar.video': 'Add video',
        'tiptap.toolbar.audio': 'Add audio',
        'tiptap.toolbar.attachment': 'Add attachment',
        'tiptap.toolbar.stt': 'Voice dictation',
        'tiptap.toolbar.tts': 'Read text',
        'tiptap.toolbar.bold': 'Bold',
        'tiptap.toolbar.italic': 'Italic',
        'tiptap.toolbar.underline': 'Underline',
        'tiptap.toolbar.linker': 'Link',
        'tiptap.toolbar.listoptions': 'Lists',
        'tiptap.toolbar.align': 'Alignment',
        'tiptap.toolbar.highlight.back': 'Highlight color',
        'tiptap.toolbar.information.pane': 'Information pane',
        'tiptap.toolbar.highlight.none': 'None',
        'tiptap.toolbar.plus': 'More',
        'tiptap.toolbar.color.text': 'Text color',
        'tiptap.toolbar.color.a13y': 'Accessible palette',
        'tiptap.toolbar.color.a13y.hint':
          'This palette ensures contrast that allows people with color blindness to distinguish different shades of colors.',
        'tiptap.toolbar.size.h1': 'Heading 1',
        'tiptap.toolbar.size.h2': 'Heading 2',
        'tiptap.toolbar.size.big': 'Big text',
        'tiptap.toolbar.size.normal': 'Normal text',
        'tiptap.toolbar.size.small': 'Small text',
        'tiptap.toolbar.size.choice': 'Text size',
        'tiptap.toolbar.typo.sans': 'Sans-serif',
        'tiptap.toolbar.typo.serif': 'Serif',
        'tiptap.toolbar.typo.mono': 'Monoscript',
        'tiptap.toolbar.typo.marelle': 'Marelle',
        'tiptap.toolbar.typo.dyslexic': 'OpenDyslexic',
        'tiptap.toolbar.typo.choice': 'Font',
        'tiptap.link.toolbar.edit': 'Edit',
        'tiptap.link.toolbar.open': 'Open in new tab',
        'tiptap.link.toolbar.unlink': 'Remove',
        'tiptap.link.toolbar.tooltip.edit': 'Edit link',
        'tiptap.link.toolbar.tooltip.open': 'Open link',
        'tiptap.link.toolbar.tooltip.unlink': 'Remove link',
        'tiptap.toolbar.emojisPicker': 'Emojis',
        'tiptap.toolbar.emojis.recentlyUsed': 'Recently used',
        'tiptap.toolbar.emojis.people': 'People',
        'tiptap.toolbar.emojis.animalsNature': 'Animals and nature',
        'tiptap.toolbar.emojis.foodDrink': 'Food and drink',
        'tiptap.toolbar.emojis.travelPlaces': 'Travel and places',
        'tiptap.toolbar.emojis.activities': 'Activities',
        'tiptap.toolbar.emojis.objects': 'Objects',
        'tiptap.toolbar.emojis.symboles': 'Symbols',
        'tiptap.toolbar.emojis.flags': 'Flags',
        'tiptap.toolbar.table': 'Table',
        'tiptap.toolbar.removeFormat': 'Remove formatting',
        'tiptap.toolbar.subscript': 'Subscript',
        'tiptap.toolbar.superscript': 'Superscript',
        'tiptap.toolbar.mathjax': 'Math formula',
        'tiptap.toolbar.embed.iframe': 'Embed/iframe element',
        'tiptap.toolbar.ulist': 'Bullet list',
        'tiptap.toolbar.olist': 'Numbered list',
        'tiptap.toolbar.text.center': 'Center',
        'tiptap.toolbar.text.justify': 'Justify',
        'tiptap.toolbar.text.left': 'Align left',
        'tiptap.toolbar.text.right': 'Align right',
        'tiptap.table.toolbar.line.above': 'Line above',
        'tiptap.table.toolbar.line.below': 'Line below',
        'tiptap.table.toolbar.col.left': 'Column left',
        'tiptap.table.toolbar.col.right': 'Column right',
        'tiptap.table.toolbar.line.head': 'Header first line',
        'tiptap.table.toolbar.col.head': 'Header first column',
        'tiptap.table.toolbar.cell.color': 'Cell color',
        'tiptap.table.toolbar.cell.bk': 'Background color',
        'tiptap.table.toolbar.cell.none': 'None',
        'tiptap.table.toolbar.add': 'Add',
        'tiptap.table.toolbar.del': 'Delete',
        'tiptap.table.toolbar.tooltip.add': 'Add an element',
        'tiptap.table.toolbar.tooltip.del': 'Delete an element',
        'tiptap.table.toolbar.del.line': 'Delete line',
        'tiptap.table.toolbar.del.col': 'Delete column',
        'tiptap.table.toolbar.del.line.head': 'Delete header line',
        'tiptap.table.toolbar.del.col.head': 'Delete header column',
        'tiptap.table.toolbar.del.array': 'Delete table',
        'tiptap.table.toolbar.split': 'Split',
        'tiptap.table.toolbar.merge': 'Merge',
        'tiptap.bubblemenu.edit': 'Edit',
        'tiptap.bubblemenu.delete': 'Delete',
        'tiptap.attachments.download': 'Download',
        'tiptap.attachments.delete': 'Delete',
        'tiptap.attachments.bloc': 'Attachments',
        'attachments': 'Attachments',
        'add.attachment': 'Add attachment',
        'conversation.copy.all.toworkspace': 'Copy all to workspace',
        'conversation.copy.toworkspace': 'Copy to workspace',
        'download.attachment': 'Download attachment',
        'download.all.attachment': 'Download all attachments',
        'remove.attachment': 'Remove attachment',
        'remove.all.attachment': 'Remove all attachments',
        'attachments.add.to.folder.modal.title': 'Add to folder',
        'attachments.add.to.folder.modal.description':
          'Choose a folder to add [[count]] attachment(s).',
        'attachments.add.to.folder.modal.cancel': 'Cancel',
        'attachments.add.to.folder.modal.add': 'Add',
        'tiptap.media.resize': 'Resize',
        'tiptap.maths.title': 'Math formula',
        'tiptap.maths.subtitle.1': 'Write your formulas using ',
        'tiptap.maths.subtitle.2': 'LaTeX Mathematics',
        'tiptap.maths.cancel': 'Cancel',
        'tiptap.maths.add': 'Add',
        'tiptap.tooltip.plus': 'More options',
        'tiptap.placeholder': 'Write content here',
        'tiptap.placeholder.information.pane': 'Write here',
        'tiptap.tooltip.bubblemenu.image.edit': 'Edit image',
        'tiptap.tooltip.bubblemenu.image.small': 'Small image',
        'tiptap.tooltip.bubblemenu.image.medium': 'Medium image',
        'tiptap.tooltip.bubblemenu.image.big': 'Large image',
        'tiptap.tooltip.bubblemenu.information.pane.info': 'Information pane',
        'tiptap.tooltip.bubblemenu.information.pane.success': 'Success pane',
        'tiptap.tooltip.bubblemenu.information.pane.warning': 'Warning pane',
        'tiptap.tooltip.bubblemenu.information.pane.question': 'Question pane',
        'tiptap.tooltip.bubblemenu.information.pane.delete': 'Delete',
        'tiptap.tooltip.upload.edit': 'Edit image',
        'tiptap.tooltip.upload.delete': 'Delete file',
        'tiptap.tooltip.upload.loading': 'Loading',
        'tiptap.tooltip.upload.loaded': 'File loaded',
        'tiptap.upload.error': 'Error during upload',
        'tiptap.upload.retry': 'Retry',
        'editor.option.undo': 'Undo',
        'editor.option.redo': 'Redo',
        'comment.author.avatar': 'Author avatar',
        'comment.publish.date': 'Published [[date]]',
        'comment.update.date': 'Modified [[date]]',
        'comment.placeholder': 'Your comment',
        'comment.post': 'Send',
        'comment.several': '[[number]] comments',
        'comment.little': '[[number]] comment',
        'comment.placeholder.textarea': 'Your comment here',
        'comment.cancel': 'Cancel',
        'comment.remove': 'Delete',
        'comment.edit': 'Update',
        'comment.save': 'Save',
        'comment.reply': 'Reply',
        'comment.more': 'Read more',
        'comment.more.replies': 'Read more replies',
        'comment.deleted': 'Comment Deleted',
        'comment.emptyscreen': 'No comments yet, be the first to comment',
        'Personnel': 'Guest',
        'Relative': 'Relative',
        'Student': 'Student',
        'Teacher': 'Teacher',
        'blog': 'Blog',
        'wiki': 'Wiki',
        'bbm.linker.int.choose': 'Choose an application',
        'search': 'Search',
        'bbm.linker.int.no.results': 'No results found',
        'bbm.linker.int.empty':
          'Select, at the top left, the application in which the resource you want to add is located!',
        'bbm.linker.int.notfound':
          'The resource you are looking for does not exist.',
        'bbm.linker.int.app.exercizer': 'Exercises distributed',
        'bbm.linker.int.app.forms': 'Forms distributed',
        'dropzone.text': 'Upload files',
        'dropzone.import': 'Add from computer',
        'dropzone.drop': 'Move files here',
        'dropzone.add.more': 'Add more files',
        'bbm.audio.recorder.defaultName': 'Enregistrement audio',
        'bbm.audio.recorder.name.label': 'Audio name',
        'bbm.audio.recorder.name': 'Name of your recording',
        'bbm.audio.recorder.device.error.title':
          'A problem occurred with your microphone.',
        'bbm.audio.recorder.device.error.text':
          'Check that your device has a microphone and that you have allowed your browser to access it.',
        'bbm.video.recorder.defaultName': 'Enregistrement vidéo',
        'bbm.video.recorder.name.label': 'Video name',
        'bbm.video.recorder.name': 'Name of your recording',
        'bbm.video.recorder.device.error.title':
          'A problem occurred with your camera or microphone.',
        'bbm.video.recorder.device.error.text':
          'Check that your device has a camera and a microphone, and that you have allowed your browser to access them.',
        'bbm.audio.record.start': 'Start',
        'bbm.audio.record.resume': 'Resume',
        'bbm.audio.record.pause': 'Pause',
        'bbm.audio.record.reset': 'Reset',
        'bbm.audio.record.save': 'Save',
        'bbm.audio.play.start': 'Play',
        'bbm.audio.play.pause': 'Pause',
        'bbm.audio.play.stop': 'Stop',
        'bbm.embed.description':
          "To add external content, copy the 'embed' or 'iframe' sharing code and paste it below.",
        'bbm.embed.title': 'Embed or iframe',
        'bbm.embed.placeholder': 'Paste your code here',
        'bbm.embed.preview': 'Preview',
        'bbm.linker.ext.text': 'Link text',
        'bbm.linker.ext.text.placeholder': 'Enter the text to display',
        'bbm.linker.ext.url': 'External link URL',
        'bbm.linker.ext.url.placeholder': 'http://www.example.com',
        'bbm.linker.open.tab': 'Open link in a new tab',
        'bbm.audio': 'Recorder',
        'bbm.device': 'My device',
        'bbm.workspace': 'Workspace',
        'bbm.embed': 'External link',
        'bbm.video.record.start': 'Start',
        'bbm.video.record.stop': 'Stop',
        'bbm.video.play.start': 'Play',
        'bbm.video.play.pause': 'Pause',
        'bbm.video.record.reset': 'Reset',
        'bbm.video.record.save': 'Save',
        'bbm.video.url.title': 'Video URL',
        'bbm.video.url.placeholder': 'Insert a Youtube link, Dailymotion, ...',
        'bbm.video.useEmbedCode': 'Use embed or iframe code',
        'bbm.video.modal.title': 'Add a video',
        'bbm.studio.modal.title': 'Studio',
        'bbm.audio.modal.title': 'Add an audio',
        'bbm.image.modal.title': 'Add an image',
        'bbm.upload.sort.title': 'Sort files by',
        'bbm.upload.sort.alpha': 'Sort files alphabetically',
        'bbm.upload.sort.date': 'Sort files by modification date',
        'bbm.attachment.modal.title': 'Add an attachment',
        'bbm.embed.modal.title': 'Add embed or iframe',
        'bbm.link.modal.title': 'Add a link',
        'bbm.linker.int': 'Internal link',
        'bbm.linker.ext': 'External link',
        'cancel': 'Cancel',
        'close': 'Close',
        'close.message': 'Fermer le message',
        'conversation': 'Messagerie',
        'show': 'Voir',
        'workspace.tree.owner': 'My folder',
        'workspace.tree.shared': 'Shared',
        'workspace.tree.protected': 'Private',
        'workspace.search.order': 'Filter',
        'sort.order.modify.desc': 'Last changes',
        'sort.order.alpha.asc': 'Asc order',
        'sort.order.alpha.desc': 'Desc order',
        'defaultPalette': 'Default palette',
        'accessiblePalette': 'Accessible palette',
        'explorer.emptyScreen.trash.title': "It's empty here!",
        'explorer.modal.share.search': 'Search for users or groups',
        'explorer.modal.share.search.placeholder':
          'Search users, groups or favorites',
        'share.save.sharebookmark': 'Save as favorites',
        'explorer.modal.share.sharebookmark.placeholder':
          'Enter a name for this favorite',
        'explorer.modal.share.sharebookmark.save': 'Save favorite',
        'workspace.empty.docSpace':
          'No resource in the document space for the moment.',
        'workspace.tree.public': 'Public folder',
        'audience.reaction.default': 'React',
        'audience.reaction.great': 'Awesome',
        'audience.reaction.congrats': 'Congrats',
        'audience.reaction.interesting': 'Instructive',
        'audience.reaction.thanks': 'Thanks',
        'audience.views.title': 'Views',
        'audience.views.detail.viewsCounter': 'Total views',
        'audience.views.detail.uniqueViewsCounter': 'People saw the post',
        'audience.views.uniqueViewsPerProfile.student': 'Student',
        'audience.views.uniqueViewsPerProfile.relative': 'Relative',
        'audience.views.uniqueViewsPerProfile.teacher': 'Teacher',
        'audience.views.uniqueViewsPerProfile.personnel': 'Staff',
        'audience.views.uniqueViewsPerProfile.guest': 'Guest',
        'audience.views.cancel': 'Cancel',
        'audience.reaction.tab.all': 'All',
        'audience.reaction.modal.more': 'More',
        'audience.reaction.modal.header': 'Reactions',
        'editor.preview.moreMedia': '+[[mediaCount]] images',
        'mediaWrapper.attachment.open': 'Open link',
        'mediaWrapper.attachment.download': 'Download',
        //----------------- BetaSwitch -----------------
        'betaSwitch.button': 'Quittez la Bêta',
        'betaSwitch.title': "L'ancienne version vous manque ?",
        'betaSwitch.description':
          'La version classique est toujours là. Revenez-y, vous pouvez repasser sur la bêta à tout moment.',
        'betaSwitch.error': 'Erreur de paramétrage.',
        //--------------------------------------------
        //----------------- HOMEPAGE -----------------
        //--------------------------------------------
        //----------------- Notifications -----------------
        'homepage.notification.type.archive': 'Mes données',
        'homepage.notification.type.blog': 'Blog',
        'homepage.notification.type.calendar': 'Agenda',
        'homepage.notification.type.collaborativeeditor': 'Pad',
        'homepage.notification.type.collaborativewall': 'Mur collaboratif',
        'homepage.notification.type.collect': 'Collectes',
        'homepage.notification.type.communities': 'Communautés',
        'homepage.notification.type.community': 'Communautés',
        'homepage.notification.type.exercizer': 'Exercices',
        'homepage.notification.type.formulaire': 'Formulaire',
        'homepage.notification.type.forum': 'Forum',
        'homepage.notification.type.homeworks': "Carnet d'activités",
        'homepage.notification.type.messagerie': 'Messagerie',
        'homepage.notification.type.mindmap': 'Carte mentale',
        'homepage.notification.type.news': 'Actualités',
        'homepage.notification.type.pages': 'Pages',
        'homepage.notification.type.poll': 'Sondage',
        'homepage.notification.type.presences': 'Présences',
        'homepage.notification.type.rack': 'Casier',
        'homepage.notification.type.rbs': 'Réservation de ressources',
        'homepage.notification.type.schoolbook': 'Carnet de liaison',
        'homepage.notification.type.scrapbook': 'Cahier multimédia',
        'homepage.notification.type.sharebigfiles': 'Poste-fichiers',
        'homepage.notification.type.support': 'Aide et support',
        'homepage.notification.type.timeline': 'Signalements',
        'homepage.notification.type.timelinegenerator': 'Frise chronologique',
        'homepage.notification.type.userbook': 'Annuaire',
        'homepage.notification.type.userbook_mood': 'Humeurs',
        'homepage.notification.type.userbook_motto': 'Devises',
        'homepage.notification.type.userbook_discovervisiblegroups':
          'Explorer le réseau',
        'homepage.notification.type.viescolaire': 'Paramétrage vie scolaire',
        'homepage.notification.type.wiki': 'Cours et Wiki',
        'homepage.notification.type.workspace': 'Espace documentaire',
        //----------------- Favorites -----------------
        'homepage.favorites.title': 'Favoris',
        'homepage.favorites.all': 'Mes applis',
        'homepage.favorites.empty':
          'Ajouter des applications à vos favoris pour les retrouver ici et y accéder rapidement !',
        //----------------- Tools -----------------
        'homepage.tools.title': 'Créer un document',
        'homepage.tools.word': 'Créer un document texte',
        'homepage.tools.powerpoint': 'Créer une présentation',
        'homepage.tools.excel': 'Créer un tableur',
        'homepage.tools.video': 'Enregistrer une vidéo',
        'homepage.tools.audio': 'Enregistrer un audio',
        'homepage.tools.seeAll': 'Voir tout',
        'homepage.tools.nextcloud.login.title': 'Enregistrer dans Nextcloud',
        'homepage.tools.nextcloud.login.description':
          'Vos enregistrements vidéo et audio sont rangés dans Nextcloud. Connectez-vous pour enregistrer.',
        'homepage.tools.nextcloud.sent':
          'Votre enregistrement a été envoyé dans Nextcloud.',
        'homepage.tools.nextcloud.sendError':
          "L'enregistrement n'a pas pu être envoyé dans Nextcloud. Il reste disponible dans vos documents.",
        'homepage.tools.nextcloud.unavailable':
          'Nextcloud est indisponible pour le moment. Réessayez plus tard.',
        'homepage.tools.tooltip.word': 'Créer un fichier texte (Word)',
        'homepage.tools.tooltip.powerpoint':
          'Créer une présentation (PowerPoint)',
        'homepage.tools.tooltip.excel': 'Créer un tableur (Excel)',
        'homepage.tools.tooltip.video': 'Enregistrer une vidéo',
        'homepage.tools.tooltip.audio': 'Enregistrer un audio',
        'homepage.tools.modal.title': 'Créer un document',
        'homepage.tools.modal.intro':
          'Avec OnlyOffice, vous pouvez créer différents types de fichiers :',
        'homepage.tools.modal.intro.nextcloud':
          'Avec Nextcloud, vous pouvez créer différents types de fichiers :',
        'homepage.tools.modal.type.word': 'Document texte',
        'homepage.tools.modal.type.powerpoint': 'Présentation',
        'homepage.tools.modal.type.excel': 'Tableur',
        'homepage.tools.modal.description.word':
          'Créez et mettez en forme des documents texte avec mise en page avancée, tableaux et images',
        'homepage.tools.modal.description.powerpoint':
          'Concevez des présentations impactantes avec diapositives, animations et diagrammes',
        'homepage.tools.modal.description.excel':
          'Organisez et analysez vos données avec des feuilles de calcul, formules et graphiques',
        'homepage.tools.modal.name': 'Nom du document',
        'homepage.tools.modal.name.placeholder': 'Saisissez un nom…',
        'homepage.tools.modal.cancel': 'Annuler',
        'homepage.tools.modal.create': 'Créer',
        //----------------- Agenda -----------------
        'homepage.agenda.title': 'Agenda',
        'homepage.agenda.openAgenda': "Accéder à l'agenda",
        'homepage.agenda.empty': 'Pas d’évènement à venir.',
        'homepage.agenda.allDay': 'Journée entière',
        'homepage.agenda.seeMore': 'Voir plus',
        'homepage.agenda.seeMoreLabel': "Voir plus d'évènements de l'agenda",
        'homepage.agenda.multiDayTime':
          '[[startTime]] - [[endDay]] à [[endTime]]',
        //----------------- Communities -----------------
        'homepage.communities.title': 'Communautés',
        'homepage.communities.actionLabel.seeMore': 'Voir plus',
        'homepage.communities.actionLabel.create': 'Créer une communauté',
        'homepage.communities.description':
          'Vous pouvez centraliser et organiser les documents et les ressources pour vos élèves.',
        'homepage.communities.subtitle':
          'Créez votre première communauté pour animez votre classe!',
        //----------------- AlloRegion -----------------
        'homepage.alloregion.title': 'Allô Région',
        'homepage.alloregion.actionLabel': 'Mes signalements',
        'homepage.alloregion.description':
          'Bâtiments, équipements : un souci dans ton lycée ?',
        'homepage.alloregion.callToAction': 'Fais-le remonter à la Région !',
        'homepage.alloregion.newRequest': 'Faire un signalement',
        //----------------- LastInfosList -----------------
        'homepage.last-infos-list.empty':
          'Retrouvez bientôt les dernières actualités liées à votre établissement içi.',
        'homepage.last-infos-list.see.more': 'Voir plus',
        'homepage.last-infos-list.title': 'Dernières actualités',
        //----------------- MessageFlashList -----------------
        'homepage.messageFlash.information': 'Information',
        'homepage.messageFlash.warning': 'Avertissement',
        'homepage.messageFlash.history.title': 'Historique des messages flash',
        'homepage.messageFlash.history.close': "Fermer l'historique",
        'homepage.messageFlash.history.empty': 'Aucun message à afficher',
        //------------------ Notifications -------------------------
        'homepage.notifications-list.title': 'Notifications',
        'homepage.notifications-list.loading': 'Loading notifications',
        'homepage.notifications-list.close': 'Close notifications',
        'homepage.notifications-list.empty.description':
          'Suivez les nouveautés sur votre réseau social éducatif ici. Vous serez informé des nouveaux partages, des mises à jour de contenus, des nouveaux commentaires, et bien plus !',
        'homepage.notifications.avatar.placeholder': "Image de l'utilisateur",
        'homepage.notifications.app-icon.placeholder': "Icône de l'application",
        'homepage.notifications.options.label': 'Options de la notification',
        'homepage.notifications.options.report': 'Signaler',
        'homepage.notifications.options.report.success':
          'La notification a bien été signalée',
        'homepage.notifications.options.report.error':
          'Erreur lors du signalement de la notification',
        'homepage.notifications.options.delete': 'Supprimer',
        'homepage.notifications.options.delete.success':
          'La notification a bien été supprimée de votre fil',
        'homepage.notifications.options.delete.error':
          'Erreur lors de la suppression de la notification',
        'homepage.notifications.report-modal.title':
          'Signaler une notification',
        'homepage.notifications.report-modal.body':
          "Attention ! Vous souhaitez signaler une notification inappropriée ou qui ne respecte pas les conditions d'utilisation de ONE. L'heure et l'origine de ce signalement seront enregistrées et transmises à un administrateur pour traitement.",
        'homepage.notifications.report-modal.confirm':
          'Signaler la notification',
        'homepage.notifications.filter-modal.trigger':
          'Filtrer les notifications',
        'homepage.notifications.filter-modal.title':
          'Filtrer les notifications',
        'homepage.notifications.filter-modal.subtitle':
          'Sélectionnez seulement les notifications importantes pour vous',
        'homepage.notifications.filter-modal.select-all': 'Tout sélectionner',
        'homepage.notifications.filter-modal.count':
          '[[selected]] / [[total]] sélectionnées',
        'homepage.notifications.filter-modal.confirm': 'Enregistrer',
        'homepage.notifications.mood.undefined': 'Humeur non renseignée',
        'homepage.notifications.mood.accomplish': 'Humeur : accompli(e)',
        'homepage.notifications.mood.distracted': 'Humeur : distrait(e)',
        'homepage.notifications.mood.focus': 'Humeur : concentré(e)',
        'homepage.notifications.mood.stressed': 'Humeur : stressé(e)',
        'homepage.notifications.mood.nervous': 'Humeur : nerveux(se)',
        'homepage.notifications.mood.impatient': 'Humeur : impatient(e)',
        'homepage.notifications.mood.serene': 'Humeur : serein(e)',
        'homepage.notifications.mood.inspired': 'Humeur : inspiré(e)',
        'homepage.notifications.mood.determined': 'Humeur : déterminé(e)',
        'homepage.notifications.mood.uncertain': 'Humeur : incertain(e)',
        //------------------ UserSpace -------------------------
        'homepage.userspace.teacher.link.classes': 'Mes classes',
        'homepage.userspace.student.link.classes': 'Mes classes',
        'homepage.userspace.student.link.teachers': 'Mes enseignants',
        'homepage.userspace.personnel.link.classesAndGroups':
          'Classes et groupes',
        'homepage.userspace.relative.link.classes':
          'La classe de [[childName]]',
        'homepage.userSpace.customizeWidgets': 'Personnaliser mes widgets',
        //------------------ SchoolSpace -------------------------
        'homepage.school-space.directory': 'Annuaire',
        'homepage.school-space.change': 'Changer d’établissement',
        //------------------ Qwant -------------------------
        'homepage.widget.qwant.title': 'Qwant',
        'homepage.widget.qwant.open': 'Ouvrir',
        'homepage.widget.qwant.description':
          'Le moteur de recherche européen qui respecte votre vie privée',
        //------------------ Universalis -------------------------
        'homepage.widget.universalis.title': 'Universalis Éducation',
        'homepage.widget.universalis.open': 'Ouvrir',
        'homepage.widget.universalis.description':
          "L'encyclopédie de référence pour réussir vos recherches scolaires",
        'homepage.widget.universalis.noUai': 'UAI non renseigné',
        //------------------ GenerationHdf -------------------------
        'homepage.widget.generation-hdf.title': 'Génération HDF',
        'homepage.widget.generation-hdf.open': 'Ouvrir',
        'homepage.widget.generation-hdf.wallets-title': 'Mes porte-monnaies',
        'homepage.widget.generation-hdf.description':
          'Toutes les aides de la Région pour réussir votre année',
        'homepage.widget.generation-hdf.placeholder': 'Numéro de carte',
        'homepage.widget.generation-hdf.error': 'Numéro de carte incorrect',
        'homepage.widget.generation-hdf.edit': 'Modifier',
        'homepage.widget.generation-hdf.submit': 'Valider',
        //------------------ UsefulLinks -------------------------
        'homepage.usefulLinks.title': 'Liens utiles',
        'homepage.usefulLinks.edit': 'Éditer',
        'homepage.usefulLinks.empty':
          'Gardez à portée de main les sites web que vous utilisez souvent !',
        'homepage.usefulLinks.modal.add': 'Ajouter un lien',
        'homepage.usefulLinks.modal.title': 'Gérer les liens utiles',
        'homepage.usefulLinks.modal.empty.title': 'Pas encore de liens ajoutés',
        'homepage.usefulLinks.modal.empty.text':
          'Gardez à portée de main les sites web que vous utilisez souvent !',
        'homepage.usefulLinks.modal.table.name': 'Nom',
        'homepage.usefulLinks.modal.table.url': 'Adresse URL',
        'homepage.usefulLinks.modal.table.actions': 'Actions',
        'homepage.usefulLinks.modal.table.edit': 'Modifier [[name]]',
        'homepage.usefulLinks.modal.table.delete': 'Supprimer [[name]]',
        'homepage.usefulLinks.form.addTitle': 'Ajouter un lien',
        'homepage.usefulLinks.form.editTitle': 'Modifier un lien',
        'homepage.usefulLinks.form.name': 'Nom',
        'homepage.usefulLinks.form.name.placeholder': 'Nom du lien utile',
        'homepage.usefulLinks.form.url': 'Lien',
        'homepage.usefulLinks.form.url.placeholder': 'https://example.fr',
        'homepage.usefulLinks.form.url.error':
          "L'adresse doit être une URL valide (ex. https://exemple.fr)",
        'homepage.usefulLinks.form.cancel': 'Annuler',
        'homepage.usefulLinks.form.save': 'Enregistrer',
        'homepage.usefulLinks.form.add.success': 'Le lien a bien été ajouté',
        'homepage.usefulLinks.form.edit.success': 'Le lien a bien été modifié',
        'homepage.usefulLinks.modal.delete.success':
          'Le lien a bien été supprimé',
        //------------------ Cantine -----------------------------
        'homepage.widget.cantine.title': 'Menu de la cantine',
        'homepage.widget.cantine.open': 'Ouvrir en plein écran',
        'homepage.widget.cantine.error':
          'Problème de connexion avec le service de cantine. Si le problème persiste, contactez votre établissement.',
        'homepage.widget.cantine.empty':
          'Le menu n’est pas disponible pour ce jour',
        'homepage.widget.cantine.emptyIllustration': 'Panneau barré',
        'homepage.widget.cantine.seeMore': 'voir plus',
        'homepage.widget.cantine.school': 'Établissement',
        'homepage.widget.cantine.menu': 'Menu',
        'homepage.widget.cantine.lunch': 'Déjeuner',
        'homepage.widget.cantine.dinner': 'Dîner',
        'homepage.widget.cantine.previousDay': 'Jour précédent',
        'homepage.widget.cantine.nextDay': 'Jour suivant',
        'homepage.widget.cantine.legend.title': 'Légende',
        'homepage.widget.cantine.legend.notice':
          'Les informations figurant dans ces menus peuvent être modifiées en fonction des approvisionnements ; les mises à jour seront effectuées en conséquence',
        'homepage.widget.cantine.category.entree': 'Entrée',
        'homepage.widget.cantine.category.plat': 'Plat',
        'homepage.widget.cantine.category.accompagnement': 'Accompagnement',
        'homepage.widget.cantine.category.laitage': 'Laitage',
        'homepage.widget.cantine.category.dessert': 'Dessert',
        'homepage.widget.cantine.tag.vegetarien': 'Végétarien',
        'homepage.widget.cantine.tag.faitmaison': 'Fait maison',
        'homepage.widget.cantine.tag.bio': 'Agriculture biologique',
        'homepage.widget.cantine.tag.local': 'Produit local',
        //------------------ ScreenTime -------------------------
        'homepage.widget.screenTime.title': "Temps d'écran",
        'homepage.widget.screenTime.open': 'Ouvrir en plein écran',
        'homepage.widget.screenTime.today': "Aujourd'hui",
        'homepage.widget.screenTime.yesterday': 'Hier',
        'homepage.widget.screenTime.empty': 'Aucune donnée trouvée.',
        'homepage.widget.screenTime.kids': 'Enfants',
        'homepage.widget.screenTime.error.connection':
          'Problème de connexion avec le service.',
        'homepage.widget.screenTime.error.contact':
          "Si le problème persiste, contactez l'ATI de votre établissement.",
        'homepage.widget.screenTime.modal.info':
          "Affichage du temps que le collégien passe sur l'ordinateur portable prêté par le Département. Le calcul du temps d'écran nécessite que l'ordinateur portable ait un accès à Internet. La fonctionnalité n'enregistre aucune donnée personnelle d'utilisation ou de navigation internet.",
        'homepage.widget.screenTime.modal.learnMore': 'En savoir plus',
        'homepage.widget.screenTime.modal.student': 'Collégien :',
        'homepage.widget.screenTime.modal.weekly': 'Vue hebdomadaire',
        'homepage.widget.screenTime.modal.daily': 'Vue quotidienne',
        'homepage.widget.screenTime.modal.previous': 'Période précédente',
        'homepage.widget.screenTime.modal.next': 'Période suivante',
        'homepage.widget.screenTime.modal.week':
          'semaine du [[start]] au [[end]]',
        'homepage.widget.screenTime.modal.day': 'le [[date]]',
        'homepage.widget.screenTime.modal.hours': 'Heures',
        'homepage.widget.screenTime.modal.minutes': 'Minutes',
        'homepage.widget.screenTime.modal.noData': 'Pas de données',
        //------------------ Stop3018 -------------------------
        'homepage.widget.stop3018.title': '3018 - stop au harcèlement !',
        'homepage.widget.stop3018.open': 'Ouvrir en plein écran',
        'homepage.widget.stop3018.logo': 'e-Enfance 3018',
        'homepage.widget.stop3018.student.description':
          'Contactez le 3018 si vous êtes victime, témoin ou auteur de harcèlement ou de violences numériques.',
        'homepage.widget.stop3018.relative.description':
          'Contactez le 3018 si vous suspectez une situation de harcèlement ou de violences numériques.',
        'homepage.widget.stop3018.service':
          'Service gratuit, anonyme, confidentiel',
        'homepage.widget.stop3018.hours': '7j/7 de 9h à 23h',
        'homepage.widget.stop3018.learnMore': 'En savoir plus',
        'homepage.widget.stop3018.quiz': 'Suis-je harcelé ?',
        'homepage.widget.stop3018.student.modal.message':
          '<strong>Être témoin ou auteur</strong> d’une situation de harcèlement, ce n’est <strong>jamais anodin</strong>. Dans les deux cas, <strong>tu as un rôle important à jouer</strong>, celui d’empêcher que la violence continue. Parfois, <strong>on peut participer sans s’en rendre compte</strong>, en riant, en partageant une vidéo, ou en ne disant rien. Pourtant, <strong>chaque geste compte</strong>, qu’il s’agisse de <strong>défendre</strong>, de <strong>réparer</strong> ou de demander <strong>pardon</strong>.',
        'homepage.widget.stop3018.relative.modal.message':
          'Le harcèlement n’est pas <strong>toujours visible ni facile à déceler</strong>. Beaucoup d’enfants <strong>gardent le silence,</strong> par <strong>honte</strong>, par <strong>peur</strong> de décevoir, faire de la peine à ses parents, ou par <strong>crainte</strong> que parler n’aggrave la situation et entraîne des <strong>représailles</strong>.<br/>Le rôle des <strong>parents</strong> et des <strong>adultes</strong> est essentiel : <strong>rester attentif</strong> aux petits <strong>changements de comportement</strong> peut permettre de <strong>détecter</strong> plus tôt une <strong>situation de mal-être</strong>.',
        'homepage.widget.stop3018.student.modal.callToAction':
          'Peu importe la situation, victime, témoin ou même auteur, adopte le réflexe 3018 !',
        'homepage.widget.stop3018.relative.modal.callToAction':
          'Si vous suspectez une situation de cyberharcèlement, contactez le 3018.',
        'homepage.widget.stop3018.modal.harassment':
          'Qu’est-ce que le harcèlement ?',
        'homepage.widget.stop3018.student.modal.faq':
          'FAQ conseils pour les jeunes',
        'homepage.widget.stop3018.relative.modal.faq':
          'FAQ conseils pour les parents',
        'homepage.widget.stop3018.student.modal.quiz':
          'Quiz : Suis-je harcelé ?',
        'homepage.widget.stop3018.modal.helpline':
          '3018, c’est le numéro national pour les jeunes victimes de harcèlement et de violences numériques.',
        'homepage.widget.stop3018.modal.app':
          'Téléchargez également l’application 3018 :',
        'homepage.widget.stop3018.modal.qrCode':
          'Télécharger l’application 3018 (nouvel onglet)',
        'homepage.widget.stop3018.modal.operator':
          'Le 3018 est opéré par e-Enfance, une association reconnue d’utilité publique.',
        //------------------ Mediacentre ----------
        'homepage.widget.mediacentre.title': 'Médiacentre',
        'homepage.widget.mediacentre.seeMore': 'Voir plus',
        'homepage.widget.mediacentre.error':
          "Impossible d'établir une connexion avec Médiacentre. Si le problème persiste, ouvrez une demande d'aide sur le module Assistance ENT.",
        'homepage.widget.mediacentre.empty': 'Aucune ressource en favoris',
        'homepage.widget.mediacentre.emptyPins': 'Aucune ressource épinglée',
        'homepage.widget.mediacentre.emptyOrientation':
          "Aucune ressource d'orientation",
        'homepage.widget.mediacentre.views': 'Ressources du Médiacentre',
        'homepage.widget.mediacentre.view.favorites': 'Mes favoris',
        'homepage.widget.mediacentre.view.pins': 'Ressources épinglées',
        'homepage.widget.mediacentre.view.orientation': 'Orientation',
        'homepage.widget.mediacentre.universalis.noUai': 'UAI non renseigné',
        'homepage.widget.mediacentre.universalis.search': 'Rechercher',
        //------------------ Avantages ----------
        'homepage.widget.avantages.title': 'Mes avantages',
        'homepage.widget.avantages.seeMore': 'Voir plus',
        'homepage.widget.avantages.textbooks': 'Manuels scolaires gratuits',
        'homepage.widget.avantages.textbooksDescription':
          'Fourniture gratuite pour tous les lycéens',
        'homepage.widget.avantages.transport': 'Transport scolaire',
        'homepage.widget.avantages.transportDescription':
          'Transports gratuits ou réduits pour les élèves',
        'homepage.widget.avantages.tutoring': 'Soutien scolaire gratuit',
        'homepage.widget.avantages.tutoringDescription':
          'Aide aux devoirs et accompagnement scolaire',
        'homepage.widget.avantages.drivingLicence': 'Aide au permis B',
        'homepage.widget.avantages.drivingLicenceDescription':
          'Subvention pour le passage du permis de conduire',
        'homepage.widget.avantages.ter': 'TER à prix réduits',
        'homepage.widget.avantages.terDescription':
          'Se déplacer en train régional à tarif réduit',
        //------------------ Carnet de bord ----------
        'homepage.widget.carnetDeBord.title': 'Carnet de bord',
        'homepage.widget.carnetDeBord.open': 'Voir plus',
        'homepage.widget.carnetDeBord.kids': 'Enfants',
        'homepage.widget.carnetDeBord.moreKids': "Plus d'enfants",
        'homepage.widget.carnetDeBord.empty': 'Aucune donnée disponible',
        'homepage.widget.carnetDeBord.error':
          "Nous avons rencontré un problème avec le service Pronote. Si le problème persiste, demandez à l'administration de votre établissement de vérifier le paramétrage de Pronote.",
        'homepage.widget.carnetDeBord.pronote': 'Voir sur Pronote',
        'homepage.widget.carnetDeBord.modal.title':
          'Carnet de bord de [[name]]',
        'homepage.widget.carnetDeBord.modal.categories': 'Catégories',
        'homepage.widget.carnetDeBord.absences.label':
          'Retards et absences non justifiés',
        'homepage.widget.carnetDeBord.absences.short': 'Retards et absences',
        'homepage.widget.carnetDeBord.absences.empty':
          'Pas de retards ou absences',
        'homepage.widget.carnetDeBord.absences.absence': 'Absence',
        'homepage.widget.carnetDeBord.absences.lateness': 'Retard',
        'homepage.widget.carnetDeBord.grades.label': 'Notes',
        'homepage.widget.carnetDeBord.grades.short': 'Notes',
        'homepage.widget.carnetDeBord.grades.empty': 'Pas de notes',
        'homepage.widget.carnetDeBord.diary.label': 'Cahier de textes',
        'homepage.widget.carnetDeBord.diary.short': 'Cahier de textes',
        'homepage.widget.carnetDeBord.diary.empty': 'Pas de devoirs',
        'homepage.widget.carnetDeBord.diary.dueDate': 'Pour [[date]]',
        'homepage.widget.carnetDeBord.diary.noDescription':
          'Pas de description',
        'homepage.widget.carnetDeBord.skills.label': 'Compétences acquises',
        'homepage.widget.carnetDeBord.skills.short': 'Compétences',
        'homepage.widget.carnetDeBord.skills.empty':
          'Pas de compétences évaluées',
        //------------------ WidgetsPersonalizationPanel ----------
        'homepage.widgetsPersonalization.title': 'Personnalisation des widgets',
        'homepage.widgetsPersonalization.description':
          "Choisissez les widgets visibles sur votre page d'accueil",
        'homepage.widgetsPersonalization.empty':
          'Aucun widget disponible pour votre établissement.',
        'homepage.widgetsPersonalization.locked':
          'Imposé par votre établissement',
        'homepage.widgetsPersonalization.toggle': 'Activer le widget [[label]]',
        //------------------ BriefMe -------------------------
        'homepage.briefme.title': 'Brief.me',
        'homepage.briefme.open': 'Ouvrir',
        'homepage.briefme.categories': 'Catégories Brief.me',
        'homepage.briefme.category.briefme': 'Brief.me',
        'homepage.briefme.category.brief-eco': 'Brief.eco',
        'homepage.briefme.category.brief-science': 'Brief.science',
        'homepage.briefme.empty': 'Il n’y a pas d’articles à afficher.',
        'homepage.briefme.error.connection':
          'Impossible d’établir une connexion avec Brief.me.',
        'homepage.briefme.error.help':
          'Si le problème persiste, ouvrez une demande d’aide sur le module Assistance ENT.',

        //------------------ Rss -------------------------
        'homepage.widget.rss.title': 'Flux RSS',
        'homepage.widget.rss.add': 'Ajouter',
        'homepage.widget.rss.edit': 'Éditer',
        'homepage.widget.rss.feeds': 'Flux RSS',
        'homepage.widget.rss.empty':
          "Suivez vos sites préférés directement depuis votre ENT ! Ajoutez l'adresse d'un flux RSS pour recevoir leurs derniers articles automatiquement.",
        'homepage.widget.rss.noArticles': 'Pas d’articles à afficher',
        'homepage.widget.rss.error':
          "L'adresse saisie ne semble pas être un flux RSS valide. Assurez-vous d'utiliser un lien se terminant souvent par .xml ou /rss.",
        'homepage.widget.rss.modal.title': 'Gérer les flux RSS',
        'homepage.widget.rss.modal.add': 'Ajouter un flux RSS',
        'homepage.widget.rss.modal.empty.title': 'Pas encore de flux ajouté',
        'homepage.widget.rss.modal.table.name': 'Nom',
        'homepage.widget.rss.modal.table.url': 'Adresse URL',
        'homepage.widget.rss.modal.table.actions': 'Actions',
        'homepage.widget.rss.modal.table.edit': 'Modifier [[title]]',
        'homepage.widget.rss.modal.table.delete': 'Supprimer [[title]]',
        'homepage.widget.rss.form.addTitle': 'Ajouter un flux RSS',
        'homepage.widget.rss.form.editTitle': 'Modifier un flux RSS',
        'homepage.widget.rss.form.title': 'Nom',
        'homepage.widget.rss.form.title.placeholder': 'Nom du flux RSS',
        'homepage.widget.rss.form.link': 'Lien',
        'homepage.widget.rss.form.link.placeholder': 'Ajouter l’URL',
        'homepage.widget.rss.form.link.caption':
          'L’URL doit renvoyer un flux au format XML',
        'homepage.widget.rss.form.link.error':
          'L’adresse doit être l’URL d’un flux RSS (ex. https://exemple.fr/rss.xml)',
        'homepage.widget.rss.form.cancel': 'Annuler',
        'homepage.widget.rss.form.save': 'Enregistrer',
        //----------------- Captation (audio & video) -----------------
        'homepage.captation.closeConfirm.title': 'Quitter le studio ?',
        'homepage.captation.closeConfirm.body':
          'Votre enregistrement n’a pas été sauvegardé et sera perdu. Voulez-vous vraiment annuler ?',
        'homepage.captation.closeConfirm.cancel': 'Continuer',
        'homepage.captation.closeConfirm.confirm': 'Annuler',
        'homepage.widget.rss.form.add.success': 'Le flux RSS a bien été ajouté',
        'homepage.widget.rss.modal.delete.success':
          'Le flux RSS a bien été supprimé',
        'homepage.widget.rss.form.edit.success':
          'Le flux RSS a bien été modifié',
        //----------------- Captation video -----------------
        'homepage.captationVideo.modal.title': 'Le Studio vidéo',
        'homepage.captationVideo.cancel': 'Annuler',
        'homepage.captationVideo.save': 'Enregistrer',
        'homepage.captationVideo.save.success':
          'La vidéo est disponible dans votre espace documentaire',
        'homepage.captationVideo.save.error':
          'Une erreur est survenue lors de la sauvegarde de la vidéo',

        //------------------ Edumalin -------------------------
        'homepage.widget.edumalin.title': 'Édumalin',
        'homepage.widget.edumalin.open': 'Accéder à Édumalin',
        'homepage.widget.edumalin.type.webinar': 'Webinaire',
        'homepage.widget.edumalin.type.announcement': 'Annonce',
        'homepage.widget.edumalin.type.news': 'Actualité',
        'homepage.widget.edumalin.type.rdv': 'RDV',
        'homepage.widget.edumalin.type.testimonial': 'Témoignage',
        'homepage.widget.edumalin.type.replay': 'Replay',
        'homepage.widget.edumalin.type.podcast': 'Podcast',
        'homepage.widget.edumalin.type.tutorial': 'Tutoriel',
        'homepage.widget.edumalin.type.other': 'Autre',
        'homepage.widget.edumalin.error.connection':
          'Impossible d’établir une connexion avec Édumalin.',
        'homepage.widget.edumalin.error.load':
          'Impossible de récupérer les informations Édumalin.',
        'homepage.widget.edumalin.error.help':
          'Si le problème persiste, ouvrez une demande d’aide sur le module Assistance ENT.',
        'homepage.widget.edumalin.error.code': 'Erreur [[code]] : [[message]]',
        'homepage.widget.edumalin.error.noResponse': 'Pas de réponse',
        'homepage.widget.edumalin.empty':
          'Il n’y a pas d’information à afficher.',
        'homepage.widget.edumalin.modal.date': 'Date :',
        'homepage.widget.edumalin.modal.duration': 'Durée :',
        'homepage.widget.edumalin.modal.durationValue': '[[duration]]min',
        'homepage.widget.edumalin.modal.place': 'Lieu :',

        //------------------ TabsKids -------------------------
        'homepage.tabsKids.see.more': 'Voir plus',
        //------------------ Captation Audio -------------------------
        'homepage.captationAudio.modal.title': 'Le studio audio',
        'homepage.captationAudio.cancel': 'Annuler',
        'homepage.captationAudio.save': 'Sauvegrader',
        'homepage.captationAudio.alert.sucess':
          'L’audio est disponible dans votre espace documentaire',
        'homepage.captationAudio.alert.error':
          'Une erreur est survenue lors de la sauvegarde de l’audio',

        //------------------------------------------------------
        //------------------ Header navigation -----------------
        'portal.header.navigation.whatsnew': 'Quoi de neuf ?',
        'portal.header.navigation.classMembers': 'La classe',
        'portal.header.navigation.myapps': 'Mes applis',
        'navbar.customize': 'Personnalisation',
        'navbar.home': 'Accueil',
        'navbar.applications': 'Mes applis',
        'navbar.myaccount': 'Mon compte',
        'navbar.community': 'Communauté',
        'navbar.disconnect': 'Déconnexion',
        'navbar.notifications': 'Notifications',
        'navbar.notifications.new': "Nouvelles notifications aujourd'hui",
        'homepage.header.myapps.empty':
          'Ajoutez et retrouvez ici vos apps favorites !',
        'homepage.header.myapps.seeMore': 'Voir plus',

        //------------------------------------------------------
        //------------------ Help Zone -----------------
        'help-zone.support.open': 'Aide',
        'help-zone.edifice-releases-notes': 'Notes de version',

        //------------------------------------------------------
        //------------------ App names -------------------------
        'collaborative-wall': 'Mur collaboratif',
        'forms': 'Formulaires',
        'support': 'Support',
        'actualites': 'Actualités',
        'rbs': 'RBS',
        //------------------------------------------------------
        //----------------- useDate (formatTimeAgo) -----------------
        'date.format.yesterday': 'Yesterday',
        'date.format.currentWeek': 'dddd',
        'date.format.currentYear': 'D MMM',
        'date.format.previousYear': 'D MMM YYYY',
        //----------------- useDate (date format spec) -----------------
        // Friendly - with time
        'date.friendly.datetime.yesterday': '[Yesterday at] h:mma',
        'date.friendly.datetime.tomorrow': '[Tomorrow at] h:mma',
        'date.friendly.datetime.weekday': 'dddd [at] h:mma',
        'date.friendly.datetime.currentYear': 'MMMM D [at] h:mma',
        'date.friendly.datetime.otherYear': 'MMMM D, YYYY [at] h:mma',
        // Friendly - without time
        'date.friendly.date.yesterday': '[Yesterday]',
        'date.friendly.date.tomorrow': '[Tomorrow]',
        'date.friendly.date.weekday': 'dddd',
        'date.friendly.date.currentYear': 'MMM D',
        'date.friendly.date.otherYear': 'MMM D, YYYY',
        // Simple & textual
        'date.long.datetime': 'MMMM D, YYYY [at] HH:mm',
        'date.long.date': 'MMMM D, YYYY',
        // Raw
        'date.raw.date': 'MM/DD/YYYY',
        'date.raw.datetime': 'MM/DD/YYYY HH:mm',
        // Calendar
        'date.calendar.today': 'Today',
        'date.calendar.yesterday': 'Yesterday',
        'date.calendar.tomorrow': 'Tomorrow',
        'date.calendar.full.currentYear': 'dddd MMMM D',
        'date.calendar.full.otherYear': 'dddd MMMM D, YYYY',
        'date.calendar.short.currentYear': 'dddd MMM D',
        'date.calendar.short.otherYear': 'dddd MMM D, YYYY',
        'date.calendar.abbr.currentYear': 'MM/DD',
        'date.calendar.abbr.otherYear': 'MM/DD/YY',
        // Week
        'date.week.current': 'This week',
        'date.week.last': 'Last week (from [[start]] to [[end]])',
        'date.week.next': 'Next week (from [[start]] to [[end]])',
        'date.week.other.currentYear': 'Week of [[start]] to [[end]]',
        'date.week.other.otherYear': 'Week of [[start]] to [[end]] [[year]]',
        'date.week.boundary.short': 'MMM D',
        'date.week.boundary.day': 'D',
        'date.week.boundary.dayMonth': 'MMMM D',
        //------------------------------------------------------
      },
    },
    // French reference keys for the `date.*` namespace (useDate), so that the
    // hook outputs can be checked against the French examples of the date
    // format spec. Other keys fall back to `en`.
    fr: {
      translation: {
        'homepage.notifications-list.loading': 'Chargement des notifications',
        'date.format.yesterday': 'Hier',
        'date.format.currentWeek': 'dddd',
        'date.format.currentYear': 'D MMM',
        'date.format.previousYear': 'D MMM YYYY',
        // Friendly - with time
        'date.friendly.datetime.yesterday': '[Hier à] HH[h]mm',
        'date.friendly.datetime.tomorrow': '[Demain à] HH[h]mm',
        'date.friendly.datetime.weekday': 'dddd [à] HH[h]mm',
        'date.friendly.datetime.currentYear': '[le] D MMMM [à] HH[h]mm',
        'date.friendly.datetime.otherYear': '[le] D MMMM YYYY [à] HH[h]mm',
        // Friendly - without time
        'date.friendly.date.yesterday': '[Hier]',
        'date.friendly.date.tomorrow': '[Demain]',
        'date.friendly.date.weekday': 'dddd',
        'date.friendly.date.currentYear': 'D MMM',
        'date.friendly.date.otherYear': 'D MMM YYYY',
        // Simple & textual
        'date.long.datetime': 'D MMMM YYYY [à] HH:mm',
        'date.long.date': 'D MMMM YYYY',
        // Raw
        'date.raw.date': 'DD/MM/YYYY',
        'date.raw.datetime': 'DD/MM/YYYY HH:mm',
        // Calendar
        'date.calendar.today': "Aujourd'hui",
        'date.calendar.yesterday': 'Hier',
        'date.calendar.tomorrow': 'Demain',
        'date.calendar.full.currentYear': 'dddd D MMMM',
        'date.calendar.full.otherYear': 'dddd D MMMM YYYY',
        'date.calendar.short.currentYear': 'dddd D MMM',
        'date.calendar.short.otherYear': 'dddd D MMM YYYY',
        'date.calendar.abbr.currentYear': 'DD/MM',
        'date.calendar.abbr.otherYear': 'DD/MM/YY',
        // Week
        'date.week.current': 'Cette semaine',
        'date.week.last': 'Semaine dernière (du [[start]] au [[end]])',
        'date.week.next': 'Semaine prochaine (du [[start]] au [[end]])',
        'date.week.other.currentYear': 'Semaine du [[start]] au [[end]]',
        'date.week.other.otherYear': 'Semaine du [[start]] au [[end]] [[year]]',
        'date.week.boundary.short': 'D MMM',
        'date.week.boundary.day': 'D',
        'date.week.boundary.dayMonth': 'D MMMM',
      },
    },
  },
  fallbackLng: 'en',
  debug: false,
  interpolation: {
    escapeValue: false,
    prefix: '[[',
    suffix: ']]',
  },
});

export default i18n;
