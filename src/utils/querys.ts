/**
 * Documentos GraphQL (queries y mutations) compartidos de la app.
 * Centralizados aquí para no declararlos dentro de los componentes.
 */

import { gql } from "@apollo/client";

// ─── Catálogos ────────────────────────────────────────────────────────────────

export const WORKS = gql`
  query Works {
    works(page: 1, take: 100) {
      data {
        uuid
        name
      }
    }
  }
`;

/** Atributos especializados de un oficio (formulario dinámico + filtros). */
export const WORK_ATTRIBUTES = gql`
  query WorkAttributes($uuid: String!) {
    work(uuid: $uuid) {
      uuid
      name
      attributes {
        uuid
        key
        label
        type
        unit
        helpText
        isFilterable
        sortOrder
        dependsOnKey
        dependsOnValue
        options {
          value
          label
        }
      }
    }
  }
`;

// ─── Servicios ────────────────────────────────────────────────────────────────

export const MY_SERVICES = gql`
  query MyServices(
    $professionalUuid: String!
    $page: Int
    $take: Int
    $search: String
  ) {
    services(
      professionalUuid: $professionalUuid
      page: $page
      take: $take
      search: $search
    ) {
      total
      currentPage
      nextPage
      data {
        uuid
        title
        description
        photo
        priceType
        basePrice
        currency
        promoEnabled
        promoPrice
        promoStartAt
        promoEndAt
        promoActive
        effectivePrice
        isActive
        schedules {
          dayOfWeek
          enabled
          startTime
          endTime
        }
        coverages {
          uuid
          label
          allCoverage
        }
        work {
          uuid
          name
        }
        attributeValues {
          attributeKey
          optionValues
          valueText
          valueNumber
          valueBool
        }
      }
    }
  }
`;

/** Un servicio por uuid para hidratar el formulario de edición del profesional. */
export const SERVICE_FOR_EDIT = gql`
  query ServiceForEdit($uuid: String!) {
    service(uuid: $uuid) {
      uuid
      title
      description
      photo
      priceType
      basePrice
      currency
      promoEnabled
      promoPrice
      promoStartAt
      promoEndAt
      isActive
      schedules {
        dayOfWeek
        enabled
        startTime
        endTime
      }
      coverages {
        uuid
        label
        allCoverage
      }
      work {
        uuid
        name
      }
      attributeValues {
        attributeKey
        optionValues
        valueText
        valueNumber
        valueBool
      }
    }
  }
`;

/** Lista de departamentos/ciudades para el filtro de ubicación. */
export const CITIES = gql`
  query Cities {
    cities {
      uuid
      name
    }
  }
`;

/** Municipios de una ciudad (para el filtro de ubicación). */
export const MUNICIPALITIES = gql`
  query Municipalities($cityUuid: String!) {
    municipalities(cityUuid: $cityUuid) {
      uuid
      name
    }
  }
`;

/** Reseñas públicas de un profesional (para el detalle del servicio). */
export const SERVICE_REVIEWS = gql`
  query ServiceReviews($professionalUuid: String!, $take: Int) {
    reviews(professionalUuid: $professionalUuid, take: $take) {
      uuid
      rating
      comment
      replyText
      replyAt
      createdAt
      client {
        firstname
        lastname
        pictureProfile
      }
      booking {
        service {
          title
        }
      }
    }
  }
`;

/** Búsqueda de servicios del cliente (explorar) con filtros avanzados. */
export const EXPLORE_SERVICES = gql`
  query ExploreServices(
    $search: String
    $workUuid: String
    $attributeFilters: [ServiceAttributeFilterInput!]
    $numericFilters: [ServiceAttributeNumericFilterInput!]
    $booleanFilters: [ServiceAttributeBooleanFilterInput!]
    $verifiedOnly: Boolean
    $bilingual: Boolean
    $handlesEmergencies: Boolean
    $languages: [String!]
    $cityUuid: String
    $municipalityUuid: String
    $minRating: Float
    $priceTypes: [String!]
    $minPrice: Float
    $maxPrice: Float
    $onlyActive: Boolean
    $take: Int!
    $page: Int
  ) {
    services(
      search: $search
      workUuid: $workUuid
      attributeFilters: $attributeFilters
      numericFilters: $numericFilters
      booleanFilters: $booleanFilters
      verifiedOnly: $verifiedOnly
      bilingual: $bilingual
      handlesEmergencies: $handlesEmergencies
      languages: $languages
      cityUuid: $cityUuid
      municipalityUuid: $municipalityUuid
      minRating: $minRating
      priceTypes: $priceTypes
      minPrice: $minPrice
      maxPrice: $maxPrice
      onlyActive: $onlyActive
      take: $take
      page: $page
    ) {
      total
      professionalsTotal
      currentPage
      nextPage
      lastPage
      data {
        uuid
        title
        description
        photo
        priceType
        basePrice
        currency
        promoActive
        isActive
        professional {
          uuid
          firstname
          lastname
          pictureProfile
          isVerified
          rating
          reviewsCount
          city {
            name
          }
          workType {
            uuid
            name
          }
        }
        work {
          uuid
          name
        }
      }
    }
  }
`;

/** Profesionales mejor calificados (rating + reseñas). Carrusel de confianza. */
export const TOP_RATED_PROFESSIONALS = gql`
  query TopRatedProfessionals($limit: Int) {
    topRatedProfessionals(limit: $limit) {
      uuid
      firstname
      lastname
      pictureProfile
      isVerified
      hasActivePromo
      rating
      reviewsCount
      city {
        name
      }
      workType {
        name
      }
    }
  }
`;

/** Oficios más populares (más profesionales). Para las categorías de explorar. */
export const POPULAR_WORKS = gql`
  query PopularWorks($limit: Int) {
    popularWorks(limit: $limit) {
      uuid
      name
      iconUrl
    }
  }
`;

/** Servicios más populares (más reservas). Para la sección "Populares" de explorar. */
export const POPULAR_SERVICES = gql`
  query PopularServices($limit: Int) {
    popularServices(limit: $limit) {
      uuid
      title
      photo
      basePrice
      promoActive
      effectivePrice
      professional {
        uuid
        firstname
        lastname
        pictureProfile
        isVerified
        rating
        reviewsCount
        city {
          name
        }
        workType {
          name
        }
      }
      work {
        uuid
        name
      }
    }
  }
`;

/** Perfil público de un profesional (para la vista de explorar del cliente). */
export const PROFESSIONAL_PROFILE = gql`
  query ProfessionalProfile($uuid: String!) {
    user(uuid: $uuid) {
      uuid
      firstname
      lastname
      pictureProfile
      isVerified
      rating
      reviewsCount
      description
      isBilingual
      handlesEmergencies
      languages
      workType {
        name
      }
      city {
        name
      }
      municipality {
        name
      }
    }
  }
`;

/** Servicios activos de un profesional (para su perfil). */
export const PROFESSIONAL_SERVICES = gql`
  query ProfessionalServices($professionalUuid: String!) {
    services(professionalUuid: $professionalUuid, onlyActive: true, take: 100) {
      data {
        uuid
        title
        description
        priceType
        basePrice
        currency
        promoActive
        effectivePrice
        work {
          name
        }
        attributeValues {
          attributeKey
          optionValues
          valueBool
        }
      }
    }
  }
`;

/** Detalle de un servicio para el cliente (vista de explorar). */
export const SERVICE_DETAIL = gql`
  query ServiceDetail($uuid: String!) {
    service(uuid: $uuid) {
      uuid
      title
      description
      photo
      priceType
      basePrice
      currency
      promoEnabled
      promoPrice
      promoStartAt
      promoEndAt
      promoActive
      effectivePrice
      professional {
        uuid
        firstname
        lastname
        pictureProfile
        isVerified
        verificationStatus
        rating
        reviewsCount
        description
        isBilingual
        handlesEmergencies
        languages
        city {
          name
        }
        municipality {
          name
        }
      }
      work {
        uuid
        name
      }
      coverages {
        uuid
        label
        allCoverage
      }
      schedules {
        dayOfWeek
        enabled
        startTime
        endTime
      }
      attributeValues {
        attributeKey
        optionValues
        valueText
        valueNumber
        valueBool
        attribute {
          label
          type
          unit
        }
      }
    }
  }
`;

/** Contacta a un profesional desde un servicio (crea/reusa la conversación). */
export const CONTACT_PROFESSIONAL = gql`
  mutation ContactProfessional(
    $clientUuid: String!
    $serviceUuid: String!
    $scheduledDate: String
    $addressUuid: String
  ) {
    contactProfessional(
      clientUuid: $clientUuid
      serviceUuid: $serviceUuid
      scheduledDate: $scheduledDate
      addressUuid: $addressUuid
    ) {
      status
      uuid
      isExistingConversation
    }
  }
`;

// ─── Perfil y direcciones del cliente ───────────────────────────────────────

export const UPDATE_MY_PROFILE = gql`
  mutation UpdateMyProfile($input: UpdateMyProfileInput!) {
    updateMyProfile(input: $input) {
      status
    }
  }
`;

export const MY_ADDRESSES = gql`
  query MyAddresses {
    myAddresses {
      uuid
      label
      reference
      latitude
      longitude
      isDefault
    }
  }
`;

export const CREATE_ADDRESS = gql`
  mutation CreateAddress($input: CreateUserAddressInput!) {
    createAddress(input: $input) {
      status
      uuid
    }
  }
`;

export const UPDATE_ADDRESS = gql`
  mutation UpdateAddress($input: UpdateUserAddressInput!) {
    updateAddress(input: $input) {
      status
    }
  }
`;

export const REMOVE_ADDRESS = gql`
  mutation RemoveAddress($uuid: String!) {
    removeAddress(uuid: $uuid) {
      status
    }
  }
`;

// ─── Reservas del cliente ───────────────────────────────────────────────────

/** Actividad reciente para el dashboard (últimas notificaciones). */
export const RECENT_NOTIFICATIONS = gql`
  query RecentNotifications($userUuid: String!, $take: Int) {
    notifications(userUuid: $userUuid, take: $take) {
      data {
        uuid
        type
        title
        description
        isRead
        createdAt
        redirectUuid
      }
    }
  }
`;

/** Reservas que recibe un PROFESIONAL (incluye datos del cliente). */
export const PROFESSIONAL_BOOKINGS = gql`
  query ProfessionalBookings($professionalUuid: String!) {
    bookings(professionalUuid: $professionalUuid, take: 100) {
      data {
        uuid
        title
        status
        scheduledAt
        startedAt
        createdAt
        totalPrice
        address
        service {
          title
        }
        client {
          uuid
          firstname
          lastname
          pictureProfile
        }
        conversation {
          uuid
        }
        review {
          rating
        }
      }
    }
  }
`;

/** Agenda del profesional: próximas reservas activas (filtradas/ordenadas en el backend). */
export const UPCOMING_BOOKINGS = gql`
  query UpcomingBookings($professionalUuid: String!, $take: Int) {
    upcomingBookings(professionalUuid: $professionalUuid, take: $take) {
      uuid
      title
      status
      scheduledAt
      address
      totalPrice
      service {
        title
      }
      client {
        firstname
        lastname
      }
    }
  }
`;

/** Métricas agregadas del dashboard del profesional (server-side, sobre todo el histórico). */
export const PROFESSIONAL_DASHBOARD_STATS = gql`
  query ProfessionalDashboardStats($professionalUuid: String!) {
    professionalDashboardStats(professionalUuid: $professionalUuid) {
      acceptanceRate
      pendingReplyCount
    }
  }
`;

/** Detalle de una reserva para el PROFESIONAL (con dirección + cliente). */
export const PROFESSIONAL_BOOKING_DETAIL = gql`
  query ProfessionalBookingDetail($uuid: String!) {
    booking(uuid: $uuid) {
      uuid
      title
      description
      status
      scheduledAt
      startedAt
      createdAt
      totalPrice
      address
      latitude
      longitude
      service {
        uuid
        title
        description
        priceType
        basePrice
      }
      client {
        uuid
        firstname
        lastname
        pictureProfile
        phone
      }
      conversation {
        uuid
      }
      review {
        rating
        comment
        replyText
      }
    }
  }
`;

/**
 * Reservas del cliente para el PANEL (hero, hoy, métricas). Toma las 100 más
 * recientes y calcula en el cliente; la lista "Mis reservas" usa la paginada.
 */
export const CLIENT_DASHBOARD_BOOKINGS = gql`
  query ClientDashboardBookings($clientUuid: String!) {
    bookings(clientUuid: $clientUuid, take: 100) {
      data {
        uuid
        title
        status
        scheduledAt
        startedAt
        totalPrice
        startPin
        service {
          title
          photo
        }
        professional {
          uuid
          firstname
          lastname
          pictureProfile
          isVerified
        }
        conversation {
          uuid
        }
        review {
          rating
        }
      }
    }
  }
`;

/** "Mis reservas": paginada, filtrada por estado y ordenada en el backend. */
export const CLIENT_BOOKINGS = gql`
  query ClientBookings(
    $clientUuid: String!
    $statuses: [BookingStatus!]
    $page: Int!
    $take: Int!
  ) {
    bookings(
      clientUuid: $clientUuid
      statuses: $statuses
      page: $page
      take: $take
      sort: ACTIVE_FIRST
    ) {
      total
      nextPage
      data {
        uuid
        title
        status
        scheduledAt
        startedAt
        totalPrice
        startPin
        cancellationReason
        service {
          uuid
          title
          photo
          priceType
        }
        professional {
          uuid
          firstname
          lastname
          pictureProfile
          isVerified
          rating
          reviewsCount
        }
        conversation {
          uuid
        }
        review {
          rating
        }
      }
    }
  }
`;

/** Conteos de los filtros de "Mis reservas" (todo el historial). */
export const CLIENT_BOOKING_COUNTS = gql`
  query ClientBookingCounts {
    myBookingCounts {
      all
      active
      completed
      cancelled
    }
  }
`;

/** Trabajos del profesional (para los números de su perfil). */
export const PROFESSIONAL_BOOKING_COUNTS = gql`
  query ProfessionalBookingCounts {
    myBookingCounts(asProfessional: true) {
      active
      completed
    }
  }
`;

/** Detalle de reserva del CLIENTE (sin dirección/mapa: eso es del profesional). */
export const CLIENT_BOOKING_DETAIL = gql`
  query ClientBookingDetail($uuid: String!) {
    booking(uuid: $uuid) {
      uuid
      title
      description
      status
      scheduledAt
      createdAt
      startedAt
      totalPrice
      startPin
      cancellationReason
      cancellationNote
      cancelledAt
      cancelledBy {
        uuid
      }
      service {
        uuid
        title
        description
        priceType
        photo
      }
      professional {
        uuid
        firstname
        lastname
        pictureProfile
        isVerified
        rating
        reviewsCount
        phone
      }
      conversation {
        uuid
      }
      review {
        rating
        comment
        replyText
      }
    }
  }
`;

/** Queries a refrescar tras cambiar una reserva del cliente (el tipo no se normaliza en caché). */
export const CLIENT_BOOKING_QUERIES_TO_REFRESH = [
  "ClientBookings",
  "ClientBookingCounts",
  "ClientBookingDetail",
  "ClientDashboardBookings",
];

export const UPDATE_BOOKING_STATUS = gql`
  mutation UpdateBookingStatus($input: UpdateBookingInput!) {
    updateBooking(input: $input) {
      status
    }
  }
`;

export const CREATE_REVIEW = gql`
  mutation CreateReview($input: CreateReviewInput!) {
    createReview(input: $input) {
      status
    }
  }
`;

export const CREATE_USER_REPORT = gql`
  mutation CreateUserReport($input: CreateUserReportInput!) {
    createUserReport(input: $input) {
      status
    }
  }
`;

export const MY_COVERAGES_FOR_SERVICE = gql`
  query MyCoveragesForService {
    myCoverages {
      uuid
      label
      allCoverage
    }
  }
`;

export const CREATE_SERVICE = gql`
  mutation CreateService($input: CreateServiceInput!) {
    createService(input: $input) {
      status
    }
  }
`;

export const UPDATE_SERVICE = gql`
  mutation UpdateService($input: UpdateServiceInput!) {
    updateService(input: $input) {
      status
    }
  }
`;

export const REMOVE_SERVICE = gql`
  mutation RemoveService($uuid: String!) {
    removeService(uuid: $uuid) {
      status
    }
  }
`;

// ─── Auth: reset de contraseña + Google ─────────────────────────────────────

export const REQUEST_PASSWORD_RESET = gql`
  mutation RequestPasswordReset($email: String!) {
    requestPasswordReset(email: $email) {
      status
      message
    }
  }
`;

export const RESET_PASSWORD = gql`
  mutation ResetPassword(
    $email: String!
    $code: String!
    $newPassword: String!
  ) {
    resetPassword(email: $email, code: $code, newPassword: $newPassword) {
      status
      message
    }
  }
`;

export const LOGIN_WITH_GOOGLE = gql`
  mutation LoginWithGoogle($idToken: String!) {
    loginWithGoogle(idToken: $idToken) {
      accessToken
      user {
        uuid
        email
        firstname
        lastname
        role {
          uuid
          value
          name
          status
        }
      }
    }
  }
`;

// ─── Estadísticas (analytics) ───────────────────────────────────────────────

/** KPIs básicos (disponibles en todos los planes). */
export const BASIC_ANALYTICS = gql`
  query MyBasicAnalytics($uuid: String!) {
    professionalFinancials(professionalUuid: $uuid) {
      totalEarnedNio
      totalEarnedUsd
      monthlyCompletedJobsCount
      earnedThisMonthNio
      pendingEarningsNio
      jobsCompletedCount
      jobsCancelledCount
      lastWorkCompletedAt
    }
    professionalReputation(professionalUuid: $uuid) {
      avgRating
      totalReviewsCount
      fiveStarCount
      mostProfitableServiceName
    }
  }
`;

// ─── Soporte al cliente ──────────────────────────────────────────────────────

/** FAQs activas para la audiencia (pantalla Soporte). */
export const SUPPORT_FAQS = gql`
  query SupportFaqs($audience: FaqAudience) {
    supportFaqs(audience: $audience) {
      uuid
      question
      answer
    }
  }
`;

export const CREATE_SUPPORT_TICKET = gql`
  mutation CreateSupportTicket($input: CreateSupportTicketInput!) {
    createSupportTicket(input: $input) {
      status
      uuid
    }
  }
`;

/** Mis solicitudes de soporte (estado + chat + rating). */
export const MY_SUPPORT_TICKETS = gql`
  query MySupportTickets($page: Int, $take: Int) {
    mySupportTickets(page: $page, take: $take) {
      data {
        uuid
        title
        category
        status
        rating
        createdAt
        conversation {
          uuid
        }
      }
      total
      nextPage
    }
  }
`;

export const RATE_SUPPORT_TICKET = gql`
  mutation RateSupportTicket($input: RateSupportTicketInput!) {
    rateSupportTicket(input: $input) {
      status
    }
  }
`;

// ─── Favoritos ───────────────────────────────────────────────────────────────

export const TOGGLE_SERVICE_FAVORITE = gql`
  mutation ToggleServiceFavorite($userUuid: String!, $serviceUuid: String!) {
    toggleServiceFavorite(userUuid: $userUuid, serviceUuid: $serviceUuid) {
      status
    }
  }
`;

export const TOGGLE_PROFESSIONAL_FAVORITE = gql`
  mutation ToggleProfessionalFavorite($userUuid: String!, $professionalUuid: String!) {
    toggleProfessionalFavorite(userUuid: $userUuid, professionalUuid: $professionalUuid) {
      status
    }
  }
`;

/** UUIDs favoritos del usuario: una sola query liviana para pintar corazones. */
export const MY_FAVORITE_UUIDS = gql`
  query MyFavoriteUuids($userUuid: String!) {
    myFavoriteUuids(userUuid: $userUuid) {
      serviceUuids
      professionalUuids
    }
  }
`;

/** Servicios favoritos (paginado, más recientes primero). */
export const MY_FAVORITE_SERVICES = gql`
  query MyFavoriteServices($userUuid: String!, $page: Int, $take: Int) {
    myFavoriteServices(userUuid: $userUuid, page: $page, take: $take) {
      data {
        uuid
        title
        photo
        priceType
        basePrice
        currency
        promoActive
        effectivePrice
        professional {
          uuid
          firstname
          lastname
          pictureProfile
          isVerified
          rating
          city {
            name
          }
        }
      }
      total
      nextPage
    }
  }
`;

/** Profesionales favoritos (paginado, más recientes primero). */
export const MY_FAVORITE_PROFESSIONALS = gql`
  query MyFavoriteProfessionals($userUuid: String!, $page: Int, $take: Int) {
    myFavoriteProfessionals(userUuid: $userUuid, page: $page, take: $take) {
      data {
        uuid
        professionalUuid
        firstname
        lastname
        pictureProfile
        isVerified
        profession
        cityName
        rating
        reviewsCount
      }
      total
      nextPage
    }
  }
`;

/** Push real de prueba al dispositivo del usuario (QA visual, con imagen). */
export const SEND_TEST_PUSH = gql`
  mutation SendTestPush($userUuid: String!) {
    sendTestPush(userUuid: $userUuid) {
      status
      message
    }
  }
`;

/** Preferencias de notificación del usuario autenticado (crea defaults si faltan). */
export const MY_NOTIFICATION_SETTINGS = gql`
  query MyNotificationSettings {
    myNotificationSettings {
      uuid
      allowMessages
      allowReviews
      allowServices
      allowPromos
    }
  }
`;

/** Actualización parcial de las preferencias de notificación. */
export const UPDATE_NOTIFICATION_SETTINGS = gql`
  mutation UpdateMyNotificationSettings($input: UpdateNotificationSettingsInput!) {
    updateMyNotificationSettings(input: $input) {
      status
    }
  }
`;

/** Registra el token de Expo Push del usuario autenticado. */
export const REGISTER_PUSH_TOKEN = gql`
  mutation RegisterPushToken($token: String!) {
    registerPushToken(token: $token) {
      status
    }
  }
`;

/** Registra una vista de perfil o de servicio (métrica; llamada silenciosa). */
export const REGISTER_VIEW = gql`
  mutation RegisterView($input: RegisterViewInput!) {
    registerView(input: $input) {
      status
    }
  }
`;

/** Conteos de vistas del profesional (perfil + por servicio). Todos los planes. */
export const PROFESSIONAL_VIEW_SUMMARY = gql`
  query ProfessionalViewSummary($professionalUuid: String!) {
    professionalViewSummary(professionalUuid: $professionalUuid) {
      profileViewsCount
      profileViewersCount
      serviceViews {
        serviceUuid
        title
        viewsCount
        viewersCount
      }
    }
  }
`;

/** Listado paginado de "quién vio" (perfil o servicio). Detalle Pro. */
export const VIEWERS = gql`
  query Viewers($professionalUuid: String, $serviceUuid: String, $page: Int, $take: Int) {
    viewers(
      professionalUuid: $professionalUuid
      serviceUuid: $serviceUuid
      page: $page
      take: $take
    ) {
      data {
        uuid
        viewerFirstname
        viewerLastname
        viewerPictureProfile
        viewerCityName
        viewCount
        updatedAt
      }
      total
      nextPage
    }
  }
`;

/** Métricas exclusivas del plan Pro (el backend las bloquea para Free). */
export const PRO_ANALYTICS = gql`
  query MyProAnalytics($uuid: String!) {
    professionalConversions(professionalUuid: $uuid) {
      chatsOpenedCount
      offersSentCount
      offersAcceptedCount
      offersRejectedCount
      chatToBookingRate
      lastNegotiationAt
    }
    professionalMonthlyTrend(professionalUuid: $uuid) {
      year
      month
      earnedNio
      jobsCompletedCount
    }
    professionalAdvancedStats(professionalUuid: $uuid) {
      ratingDistribution {
        stars
        count
      }
      totalClientsCount
      repeatClientsCount
      repeatClientRate
      serviceBreakdown {
        serviceUuid
        title
        bookingsCount
        revenueNio
      }
      favoritesCount
    }
  }
`;

// ─── Cobertura del profesional ──────────────────────────────────────────────

export const MY_COVERAGES = gql`
  query MyCoverages {
    myCoverages {
      uuid
      allCoverage
      label
      latitude
      longitude
      radiusKm
    }
  }
`;

export const CREATE_COVERAGE = gql`
  mutation CreateCoverage($input: CreateCoverageInput!) {
    createCoverage(input: $input) {
      status
    }
  }
`;

export const UPDATE_COVERAGE = gql`
  mutation UpdateCoverage($input: UpdateCoverageInput!) {
    updateCoverage(input: $input) {
      status
    }
  }
`;

export const REMOVE_COVERAGE = gql`
  mutation RemoveCoverage($uuid: String!) {
    removeCoverage(uuid: $uuid) {
      status
    }
  }
`;

// ─── Suscripción (Stripe) ───────────────────────────────────────────────────

export const CREATE_CHECKOUT_SESSION = gql`
  mutation CreateCheckoutSession($input: CheckoutSessionInput!) {
    createCheckoutSession(input: $input) {
      url
    }
  }
`;

export const CREATE_CUSTOMER_PORTAL = gql`
  mutation CreateCustomerPortal {
    createCustomerPortal {
      url
    }
  }
`;

// ─── Explorar: cerca de usted ──────────────────────────────────────────────
/** Profesionales dentro del radio, ordenados por distancia (ubicación aproximada). */
export const NEARBY_PROFESSIONALS = gql`
  query NearbyProfessionals(
    $latitude: Float!
    $longitude: Float!
    $radiusKm: Float!
    $availableToday: Boolean
    $verifiedOnly: Boolean
    $handlesEmergencies: Boolean
    $minRating: Float
  ) {
    nearbyProfessionals(
      latitude: $latitude
      longitude: $longitude
      radiusKm: $radiusKm
      availableToday: $availableToday
      verifiedOnly: $verifiedOnly
      handlesEmergencies: $handlesEmergencies
      minRating: $minRating
    ) {
      distanceKm
      approxLatitude
      approxLongitude
      fromPrice
      isAvailableToday
      professional {
        uuid
        firstname
        lastname
        pictureProfile
        isVerified
        handlesEmergencies
        rating
        reviewsCount
        workType {
          name
          iconUrl
        }
      }
    }
  }
`;

/** Oficios que más crecen esta semana en la ciudad del cliente. */
export const TRENDING_WORKS = gql`
  query TrendingWorks($cityUuid: String) {
    trendingWorks(cityUuid: $cityUuid) {
      growthPercent
      work {
        uuid
        name
      }
    }
  }
`;

// ─── Promociones: de sus favoritos y cerca de usted ────────────────────────
const PROMOTION_FIELDS = gql`
  fragment PromotionFields on Promotion {
    discountPercent
    distanceKm
    service {
      uuid
      title
      photo
      basePrice
      effectivePrice
      promoEndAt
      professional {
        uuid
        firstname
        lastname
        pictureProfile
        isVerified
      }
    }
  }
`;

/** Promos vigentes de sus profesionales favoritos y servicios guardados (con distancia si hay punto). */
export const FAVORITE_PROMOTIONS = gql`
  ${PROMOTION_FIELDS}
  query FavoritePromotions($latitude: Float, $longitude: Float) {
    favoritePromotions(latitude: $latitude, longitude: $longitude) {
      ...PromotionFields
    }
  }
`;

/** Promos vigentes dentro del radio, más cercanas primero. */
export const NEARBY_PROMOTIONS = gql`
  ${PROMOTION_FIELDS}
  query NearbyPromotions($latitude: Float!, $longitude: Float!, $radiusKm: Float!) {
    nearbyPromotions(latitude: $latitude, longitude: $longitude, radiusKm: $radiusKm) {
      ...PromotionFields
    }
  }
`;

// ─── Chat ──────────────────────────────────────────────────────────────────
const CHAT_MESSAGE_FIELDS = gql`
  fragment ChatMessageFields on Message {
    uuid
    type
    messageText
    offerAmount
    offerStatus
    isRead
    createdAt
    sender {
      uuid
      firstname
    }
    files {
      uuid
      fileUrl
      fileType
    }
  }
`;

/** Hilo: participantes, reserva (estado, precio, PIN del cliente) y la página de mensajes más reciente. */
export const CONVERSATION_DETAIL = gql`
  ${CHAT_MESSAGE_FIELDS}
  query ConversationDetail($uuid: String!, $take: Int!) {
    conversation(uuid: $uuid) {
      uuid
      type
      isClosed
      booking {
        uuid
        title
        status
        totalPrice
        scheduledAt
        startPin
        service {
          title
        }
      }
      client {
        uuid
        firstname
        lastname
        pictureProfile
        isVerified
      }
      professional {
        uuid
        firstname
        lastname
        pictureProfile
        isVerified
      }
      messagePage(take: $take) {
        hasMore
        data {
          ...ChatMessageFields
        }
      }
    }
  }
`;

/** Mensajes anteriores a `beforeUuid` (el más antiguo que ya se muestra). */
export const CONVERSATION_MESSAGES_PAGE = gql`
  ${CHAT_MESSAGE_FIELDS}
  query ConversationMessagesPage($uuid: String!, $take: Int!, $beforeUuid: String!) {
    conversation(uuid: $uuid) {
      uuid
      messagePage(take: $take, beforeUuid: $beforeUuid) {
        hasMore
        data {
          ...ChatMessageFields
        }
      }
    }
  }
`;

export const MARK_CONVERSATION_READ = gql`
  mutation MarkConversationAsRead($conversationUuid: String!, $userUuid: String!) {
    markConversationAsRead(conversationUuid: $conversationUuid, userUuid: $userUuid) {
      status
    }
  }
`;

export const RESPOND_TO_OFFER = gql`
  mutation RespondToOffer($messageUuid: String!, $userUuid: String!, $accept: Boolean!) {
    respondToOffer(messageUuid: $messageUuid, userUuid: $userUuid, accept: $accept) {
      status
    }
  }
`;
