import { AnalyticsService } from '../analytics/Service';
import { AudienceService } from '../audience/Service';
import { IAudienceService } from '../audience/interface';
import { CacheService } from '../cache/Service';
import { ConfService } from '../configure/Service';
import { DataService } from '../data/Service';
import { IDataService } from '../data/interface';
import { DirectoryService } from '../directory/Service';
import { EmbedderService } from '../embedder/Service';
import { App, ResourceType } from '../globals';
import { GoogleDriveService } from '../googledrive/Service';
import { TimelineService } from '../apps/timeline/Service';
import { IdiomService } from '../idiom/Service';
import { INotifyFramework, NotifyFrameworkFactory } from '../notify/interfaces';
import { NextcloudService } from '../nextcloud/Service';
import { ResourceService } from '../resources/ResourceService';
import { SnipletsService } from '../resources/SnipletsService';
import {
  IBehaviourService,
  IResourceService,
  IWebResourceService,
} from '../resources/interface';
import { RightService } from '../rights/Service';
import { SessionService } from '../session/Service';
import { ShareService } from '../share/Service';
import { HttpService } from '../transport/Service';
import { VideoService } from '../video/Service';
import { WidgetService } from '../widget/Service';
import { WorkspaceService } from '../workspace/Service';

export interface IOdeServices {
  analytics(): AnalyticsService;
  audience(application: App, resourceType: ResourceType): IAudienceService;
  cache(): CacheService;
  conf(): ConfService;
  data(): IDataService;
  directory(): DirectoryService;
  googledrive(): GoogleDriveService;
  http(): HttpService;
  idiom(): IdiomService;
  nextcloud(): NextcloudService;
  notify(): INotifyFramework;
  resource(
    application: App,
    resourceType?: ResourceType,
  ): IResourceService & IWebResourceService;
  behaviour(application: App, resourceType: ResourceType): IBehaviourService;
  rights(): RightService;
  session(): SessionService;
  share(): ShareService;
  timeline(): TimelineService;
  video(): VideoService;
  widget(): WidgetService;
  workspace(): WorkspaceService;
  embedder(): EmbedderService;
}

export class OdeServices implements IOdeServices {
  private _analytics: AnalyticsService;
  private _cache: CacheService;
  private _conf: ConfService;
  private _data: DataService;
  private _directory: DirectoryService;
  private _googledrive: GoogleDriveService;
  private _http: HttpService;
  private _idiom: IdiomService;
  private _nextcloud: NextcloudService;
  private _notify: INotifyFramework;
  private _rights: RightService;
  private _session: SessionService;
  private _share: ShareService;
  private _timeline: TimelineService;
  private _video: VideoService;
  private _widget: WidgetService;
  private _workspace: WorkspaceService;
  private _embedder: EmbedderService;

  constructor() {
    this._analytics = new AnalyticsService(this);
    this._cache = new CacheService(this);
    this._conf = new ConfService(this);
    this._data = new DataService(this);
    this._directory = new DirectoryService(this);
    this._googledrive = new GoogleDriveService(this);
    this._http = new HttpService(this);
    this._idiom = new IdiomService(this);
    this._nextcloud = new NextcloudService(this);
    this._notify = NotifyFrameworkFactory.instance();
    this._rights = new RightService(this);
    this._session = new SessionService(this);
    this._share = new ShareService(this);
    this._timeline = new TimelineService(this);
    this._video = new VideoService(this);
    this._widget = new WidgetService(this);
    this._workspace = new WorkspaceService(this);
    this._embedder = new EmbedderService(this);
  }

  public initialize(): OdeServices {
    this._data.initialize();
    return this;
  }

  analytics() {
    return this._analytics;
  }

  audience(application: App, resourceType: ResourceType): IAudienceService {
    return new AudienceService(this, application, resourceType);
  }

  cache() {
    return this._cache;
  }

  conf() {
    return this._conf;
  }

  data() {
    return this._data;
  }

  directory(): DirectoryService {
    return this._directory;
  }

  googledrive() {
    return this._googledrive;
  }

  http() {
    return this._http;
  }

  idiom() {
    return this._idiom;
  }

  nextcloud() {
    return this._nextcloud;
  }

  notify() {
    return this._notify;
  }

  resource(
    application: App,
    resourceType?: ResourceType,
  ): IResourceService & IWebResourceService {
    if (!resourceType) {
      return ResourceService.findMainService({ application }, this);
    }
    return ResourceService.findService({ application, resourceType }, this);
  }

  behaviour(application: App, resourceType: ResourceType): IBehaviourService {
    return SnipletsService.findBehaviour({ application, resourceType }, this);
  }

  rights() {
    return this._rights;
  }

  session() {
    return this._session;
  }

  share() {
    return this._share;
  }

  timeline() {
    return this._timeline;
  }

  video() {
    return this._video;
  }

  widget() {
    return this._widget;
  }

  workspace() {
    return this._workspace;
  }

  embedder() {
    return this._embedder;
  }
}
