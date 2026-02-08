import Map "mo:core/Map";
import Text "mo:core/Text";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";



actor {
  public type MembershipTier = {
    #free;
    #kSilver;
    #kGold;
    #kDiamond;
  };

  public type ProjectMetaData = {
    id : Text;
    name : Text;
    createdAt : Nat64;
    lastModified : Nat64;
  };

  public type UserProfile = {
    name : Text;
    selectedTier : MembershipTier;
    avatar : Text;
    bio : Text;
    voiceSettings : Text;
    savedProjects : List.List<ProjectMetaData>;
  };

  public type ProjectMetaDataView = {
    id : Text;
    name : Text;
    createdAt : Nat64;
    lastModified : Nat64;
  };

  public type UserProfileView = {
    name : Text;
    selectedTier : MembershipTier;
    avatar : Text;
    bio : Text;
    voiceSettings : Text;
    savedProjects : [ProjectMetaDataView];
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  func toProfileView(profile : UserProfile) : UserProfileView {
    {
      name = profile.name;
      selectedTier = profile.selectedTier;
      avatar = profile.avatar;
      bio = profile.bio;
      voiceSettings = profile.voiceSettings;
      savedProjects = profile.savedProjects.toArray().map(
        func(project) {
          {
            id = project.id;
            name = project.name;
            createdAt = project.createdAt;
            lastModified = project.lastModified;
          };
        }
      );
    };
  };

  func fromProfileView(view : UserProfileView) : UserProfile {
    {
      name = view.name;
      selectedTier = view.selectedTier;
      avatar = view.avatar;
      bio = view.bio;
      voiceSettings = view.voiceSettings;
      savedProjects = List.fromArray(
        view.savedProjects.map(
          func(project) {
            {
              id = project.id;
              name = project.name;
              createdAt = project.createdAt;
              lastModified = project.lastModified;
            };
          }
        )
      );
    };
  };

  public shared ({ caller }) func selectMembershipTier(tier : MembershipTier) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can select membership tiers");
    };

    switch (userProfiles.get(caller)) {
      case (?profile) {
        userProfiles.add(caller, { profile with selectedTier = tier });
      };
      case (null) {
        let newProfile : UserProfile = {
          name = "";
          selectedTier = tier;
          avatar = "";
          bio = "";
          voiceSettings = "";
          savedProjects = List.empty<ProjectMetaData>();
        };
        userProfiles.add(caller, newProfile);
      };
    };
  };

  public query ({ caller }) func hasFullMuteAccess() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      return false;
    };

    switch (userProfiles.get(caller)) {
      case (?profile) {
        switch (profile.selectedTier) {
          case (#free) { false };
          case (_) { true };
        };
      };
      case (null) { false };
    };
  };

  public query func getTierBenefits(tier : MembershipTier) : async Text {
    switch (tier) {
      case (#free) { "Free Membership: Access to basic DAW controls without full mute capability." };
      case (#kSilver) { "K-Silver ($4.99/month): Access to basic DAW controls and full mute capability." };
      case (#kGold) { "K-Gold ($9.99/month): Includes all Silver features plus enhanced control capabilities and priority support." };
      case (#kDiamond) { "K-Diamond ($15.99/month): Full access to all DAW features, including exclusive content and advanced customization options." };
    };
  };

  public shared ({ caller }) func executeCommand(commandId : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can execute DAW commands");
    };

    switch (commandId) {
      case ("play") { "Playing music..." };
      case ("stop") { "Stopping playback..." };
      case ("record") { "Recording started..." };
      case ("navigate") { "Navigation command executed." };
      case ("open_help") { "Opening help section..." };
      case ("open_updates") { "Checking for updates..." };
      case (_) { Runtime.trap("Unknown command") };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfileView {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    switch (userProfiles.get(caller)) {
      case (null) { null };
      case (?profile) { ?toProfileView(profile) };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfileView {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (userProfiles.get(user)) {
      case (null) { null };
      case (?profile) { ?toProfileView(profile) };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfileView) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, fromProfileView(profile));
  };

  public shared ({ caller }) func saveProject(project : ProjectMetaDataView) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save projects");
    };

    let currentProfile = switch (userProfiles.get(caller)) {
      case (?profile) { profile };
      case (null) {
        Runtime.trap("No profile found for the caller");
      };
    };

    let existingProjects = currentProfile.savedProjects;

    let filteredProjects = existingProjects.filter(
      func(existingProject) { existingProject.id != project.id }
    );

    filteredProjects.add({
      id = project.id;
      name = project.name;
      createdAt = project.createdAt;
      lastModified = project.lastModified;
    });

    let updatedProfile : UserProfile = {
      name = currentProfile.name;
      selectedTier = currentProfile.selectedTier;
      avatar = currentProfile.avatar;
      bio = currentProfile.bio;
      voiceSettings = currentProfile.voiceSettings;
      savedProjects = filteredProjects;
    };

    userProfiles.add(caller, updatedProfile);
  };

  public shared ({ caller }) func renameProject(projectId : Text, newName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can rename projects");
    };

    let currentProfile = switch (userProfiles.get(caller)) {
      case (?profile) { profile };
      case (null) {
        Runtime.trap("No profile found for the caller");
      };
    };

    let existingProjects = currentProfile.savedProjects;

    let updatedProjects = existingProjects.map<ProjectMetaData, ProjectMetaData>(
      func(project) {
        if (project.id == projectId) {
          {
            project with
            name = newName;
            lastModified = getCurrentTimestamp();
          };
        } else {
          project;
        };
      }
    );

    let updatedProfile : UserProfile = {
      name = currentProfile.name;
      selectedTier = currentProfile.selectedTier;
      avatar = currentProfile.avatar;
      bio = currentProfile.bio;
      voiceSettings = currentProfile.voiceSettings;
      savedProjects = updatedProjects;
    };

    userProfiles.add(caller, updatedProfile);
  };

  public shared ({ caller }) func removeProject(projectId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove projects");
    };

    let currentProfile = switch (userProfiles.get(caller)) {
      case (?profile) { profile };
      case (null) {
        Runtime.trap("No profile found for the caller");
      };
    };

    let existingProjects = currentProfile.savedProjects;

    let filteredProjects = existingProjects.filter(
      func(project) { project.id != projectId }
    );

    let updatedProfile : UserProfile = {
      name = currentProfile.name;
      selectedTier = currentProfile.selectedTier;
      avatar = currentProfile.avatar;
      bio = currentProfile.bio;
      voiceSettings = currentProfile.voiceSettings;
      savedProjects = filteredProjects;
    };

    userProfiles.add(caller, updatedProfile);
  };

  func getCurrentTimestamp() : Nat64 {
    0; // Placeholder for actual timestamp retrieval logic
  };
};
