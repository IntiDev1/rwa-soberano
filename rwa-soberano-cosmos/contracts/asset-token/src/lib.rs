// contracts/asset-token/src/lib.rs
use cosmwasm_std::{
    entry_point, to_binary, Addr, Binary, Deps, DepsMut, Env, MessageInfo, Response, StdError,
    StdResult, Uint64,
};
use cw2::set_contract_version;
use cw_storage_plus::{Item, Map};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

// Version info
const CONTRACT_NAME: &str = "crates.io:rwa-asset-token";
const CONTRACT_VERSION: &str = "1.0.0";

// Storage
pub const CONFIG: Item<Config> = Item::new("config");
pub const TOKENS: Map<&str, TokenInfo> = Map::new("tokens");
pub const OWNER_OF: Map<&str, Addr> = Map::new("owner_of");
pub const BALANCES: Map<&Addr, Uint64> = Map::new("balances");
pub const TOKEN_COUNT: Item<Uint64> = Item::new("token_count");

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
pub struct Config {
    pub minter: Addr,
    pub name: String,
    pub symbol: String,
    pub max_supply: Option<Uint64>, // Opcional: límite máximo de tokens
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
pub struct TokenInfo {
    pub token_id: String,
    pub owner: Addr,
    pub token_uri: Option<String>,
    pub metadata: Option<TokenMetadata>, // Metadata específica para RWA
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
pub struct TokenMetadata {
    pub asset_type: String,            // "real_estate", "art", "commodity"
    pub valuation: Uint64,             // Valoración en USD
    pub currency: String,              // "USD", "EUR"
    pub location: Option<String>,      // Ubicación física
    pub document_hash: Option<String>, // Hash en Celestia DA
    pub properties: Vec<Property>,     // Propiedades adicionales
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
pub struct Property {
    pub key: String,
    pub value: String,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
pub struct InstantiateMsg {
    pub minter: String,
    pub name: String,
    pub symbol: String,
    pub max_supply: Option<Uint64>,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum ExecuteMsg {
    Mint {
        recipient: String,
        token_id: String,
        token_uri: Option<String>,
        metadata: Option<TokenMetadata>,
    },
    Transfer {
        recipient: String,
        token_id: String,
    },
    TransferFrom {
        owner: String,
        recipient: String,
        token_id: String,
    },
    UpdateMetadata {
        token_id: String,
        metadata: TokenMetadata,
    },
    // Solo minter puede quemar
    Burn {
        token_id: String,
    },
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum QueryMsg {
    GetToken {
        token_id: String,
    },
    GetOwner {
        token_id: String,
    },
    GetBalance {
        owner: String,
    },
    GetConfig {},
    ListTokens {
        start_after: Option<String>,
        limit: Option<u32>,
    },
    TokensByOwner {
        owner: String,
        start_after: Option<String>,
        limit: Option<u32>,
    },
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
pub struct TokenResponse {
    pub token: Option<TokenInfo>,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
pub struct OwnerResponse {
    pub owner: Option<Addr>,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
pub struct BalanceResponse {
    pub balance: Uint64,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
pub struct ConfigResponse {
    pub config: Config,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, JsonSchema)]
pub struct TokensResponse {
    pub tokens: Vec<TokenInfo>,
}

// --- Entry Points ---

#[entry_point]
pub fn instantiate(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    msg: InstantiateMsg,
) -> StdResult<Response> {
    set_contract_version(deps.storage, CONTRACT_NAME, CONTRACT_VERSION)?;

    let config = Config {
        minter: deps.api.addr_validate(&msg.minter)?,
        name: msg.name,
        symbol: msg.symbol,
        max_supply: msg.max_supply,
    };

    CONFIG.save(deps.storage, &config)?;
    TOKEN_COUNT.save(deps.storage, &Uint64::zero())?;

    Ok(Response::new()
        .add_attribute("method", "instantiate")
        .add_attribute("minter", config.minter)
        .add_attribute("name", config.name)
        .add_attribute("symbol", config.symbol))
}

#[entry_point]
pub fn execute(deps: DepsMut, env: Env, info: MessageInfo, msg: ExecuteMsg) -> StdResult<Response> {
    match msg {
        ExecuteMsg::Mint {
            recipient,
            token_id,
            token_uri,
            metadata,
        } => try_mint(deps, env, info, recipient, token_id, token_uri, metadata),
        ExecuteMsg::Transfer {
            recipient,
            token_id,
        } => try_transfer(deps, env, info, recipient, token_id),
        ExecuteMsg::TransferFrom {
            owner,
            recipient,
            token_id,
        } => try_transfer_from(deps, env, info, owner, recipient, token_id),
        ExecuteMsg::UpdateMetadata { token_id, metadata } => {
            try_update_metadata(deps, env, info, token_id, metadata)
        }
        ExecuteMsg::Burn { token_id } => try_burn(deps, env, info, token_id),
    }
}

#[entry_point]
pub fn query(deps: Deps, _env: Env, msg: QueryMsg) -> StdResult<Binary> {
    match msg {
        QueryMsg::GetToken { token_id } => {
            let token = TOKENS.may_load(deps.storage, &token_id)?;
            to_binary(&TokenResponse { token })
        }
        QueryMsg::GetOwner { token_id } => {
            let owner = OWNER_OF.may_load(deps.storage, &token_id)?;
            to_binary(&OwnerResponse { owner })
        }
        QueryMsg::GetBalance { owner } => {
            let owner_addr = deps.api.addr_validate(&owner)?;
            let balance = BALANCES
                .load(deps.storage, &owner_addr)
                .unwrap_or(Uint64::zero());
            to_binary(&BalanceResponse { balance })
        }
        QueryMsg::GetConfig {} => {
            let config = CONFIG.load(deps.storage)?;
            to_binary(&ConfigResponse { config })
        }
        QueryMsg::ListTokens { start_after, limit } => {
            let tokens = list_tokens(deps, start_after, limit)?;
            to_binary(&TokensResponse { tokens })
        }
        QueryMsg::TokensByOwner {
            owner,
            start_after,
            limit,
        } => {
            let tokens = tokens_by_owner(deps, owner, start_after, limit)?;
            to_binary(&TokensResponse { tokens })
        }
    }
}

// --- Business Logic ---

fn try_mint(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    recipient: String,
    token_id: String,
    token_uri: Option<String>,
    metadata: Option<TokenMetadata>,
) -> StdResult<Response> {
    let config = CONFIG.load(deps.storage)?;

    // Solo el minter puede crear tokens
    if info.sender != config.minter {
        return Err(StdError::generic_err("Unauthorized: only minter can mint"));
    }

    // Verificar si el token ya existe
    if TOKENS.has(deps.storage, &token_id) {
        return Err(StdError::generic_err("Token already exists"));
    }

    // Verificar límite de supply
    if let Some(max_supply) = config.max_supply {
        let current_count = TOKEN_COUNT.load(deps.storage)?;
        if current_count >= max_supply {
            return Err(StdError::generic_err("Max supply reached"));
        }
        TOKEN_COUNT.save(deps.storage, &(current_count + Uint64::one()))?;
    }

    let recipient_addr = deps.api.addr_validate(&recipient)?;

    // Crear token info
    let token_info = TokenInfo {
        token_id: token_id.clone(),
        owner: recipient_addr.clone(),
        token_uri,
        metadata,
    };

    // Guardar en storage
    TOKENS.save(deps.storage, &token_id, &token_info)?;
    OWNER_OF.save(deps.storage, &token_id, &recipient_addr)?;

    // Actualizar balance
    let current_balance = BALANCES
        .load(deps.storage, &recipient_addr)
        .unwrap_or(Uint64::zero());
    BALANCES.save(
        deps.storage,
        &recipient_addr,
        &(current_balance + Uint64::one()),
    )?;

    Ok(Response::new()
        .add_attribute("method", "mint")
        .add_attribute("token_id", token_id)
        .add_attribute("recipient", recipient)
        .add_attribute("minter", info.sender))
}

fn try_transfer(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    recipient: String,
    token_id: String,
) -> StdResult<Response> {
    // Verificar que el token existe
    let token = TOKENS.load(deps.storage, &token_id)?;

    // Verificar que el sender es el owner
    if info.sender != token.owner {
        return Err(StdError::generic_err("Unauthorized: not token owner"));
    }

    let recipient_addr = deps.api.addr_validate(&recipient)?;

    // Actualizar ownership
    TOKENS.update(deps.storage, &token_id, |token| -> StdResult<_> {
        match token {
            Some(mut t) => {
                t.owner = recipient_addr.clone();
                Ok(t)
            }
            None => Err(StdError::generic_err("Token not found")),
        }
    })?;

    OWNER_OF.save(deps.storage, &token_id, &recipient_addr)?;

    // Actualizar balances
    BALANCES.update(deps.storage, &info.sender, |balance| -> StdResult<_> {
        Ok(balance.unwrap_or(Uint64::zero()) - Uint64::one())
    })?;

    BALANCES.update(deps.storage, &recipient_addr, |balance| -> StdResult<_> {
        Ok(balance.unwrap_or(Uint64::zero()) + Uint64::one())
    })?;

    Ok(Response::new()
        .add_attribute("method", "transfer")
        .add_attribute("token_id", token_id)
        .add_attribute("from", info.sender)
        .add_attribute("to", recipient))
}

fn try_transfer_from(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    owner: String,
    recipient: String,
    token_id: String,
) -> StdResult<Response> {
    // Esta función permitiría transferencias aprobadas
    // Por simplicidad, solo el minter puede usar esta función
    let config = CONFIG.load(deps.storage)?;
    if info.sender != config.minter {
        return Err(StdError::generic_err(
            "Unauthorized: only minter can transfer from",
        ));
    }

    let owner_addr = deps.api.addr_validate(&owner)?;
    let recipient_addr = deps.api.addr_validate(&recipient)?;

    // Verificar que el owner actual es correcto
    let current_owner = OWNER_OF.load(deps.storage, &token_id)?;
    if current_owner != owner_addr {
        return Err(StdError::generic_err("Owner mismatch"));
    }

    // Transferir
    TOKENS.update(deps.storage, &token_id, |token| -> StdResult<_> {
        match token {
            Some(mut t) => {
                t.owner = recipient_addr.clone();
                Ok(t)
            }
            None => Err(StdError::generic_err("Token not found")),
        }
    })?;

    OWNER_OF.save(deps.storage, &token_id, &recipient_addr)?;

    // Actualizar balances
    BALANCES.update(deps.storage, &owner_addr, |balance| -> StdResult<_> {
        Ok(balance.unwrap_or(Uint64::zero()) - Uint64::one())
    })?;

    BALANCES.update(deps.storage, &recipient_addr, |balance| -> StdResult<_> {
        Ok(balance.unwrap_or(Uint64::zero()) + Uint64::one())
    })?;

    Ok(Response::new()
        .add_attribute("method", "transfer_from")
        .add_attribute("token_id", token_id)
        .add_attribute("from", owner)
        .add_attribute("to", recipient)
        .add_attribute("executor", info.sender))
}

fn try_update_metadata(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    token_id: String,
    metadata: TokenMetadata,
) -> StdResult<Response> {
    let token = TOKENS.load(deps.storage, &token_id)?;

    // Solo el owner o minter puede actualizar metadata
    let config = CONFIG.load(deps.storage)?;
    if info.sender != token.owner && info.sender != config.minter {
        return Err(StdError::generic_err(
            "Unauthorized: not token owner or minter",
        ));
    }

    TOKENS.update(deps.storage, &token_id, |token| -> StdResult<_> {
        match token {
            Some(mut t) => {
                t.metadata = Some(metadata);
                Ok(t)
            }
            None => Err(StdError::generic_err("Token not found")),
        }
    })?;

    Ok(Response::new()
        .add_attribute("method", "update_metadata")
        .add_attribute("token_id", token_id)
        .add_attribute("updater", info.sender))
}

fn try_burn(deps: DepsMut, _env: Env, info: MessageInfo, token_id: String) -> StdResult<Response> {
    let config = CONFIG.load(deps.storage)?;

    // Solo el minter puede quemar tokens
    if info.sender != config.minter {
        return Err(StdError::generic_err("Unauthorized: only minter can burn"));
    }

    let token = TOKENS.load(deps.storage, &token_id)?;

    // Remover token
    TOKENS.remove(deps.storage, &token_id);
    OWNER_OF.remove(deps.storage, &token_id);

    // Actualizar balance del owner
    BALANCES.update(deps.storage, &token.owner, |balance| -> StdResult<_> {
        Ok(balance.unwrap_or(Uint64::zero()) - Uint64::one())
    })?;

    // Actualizar contador
    if config.max_supply.is_some() {
        TOKEN_COUNT.update(deps.storage, |count| -> StdResult<_> {
            Ok(count - Uint64::one())
        })?;
    }

    Ok(Response::new()
        .add_attribute("method", "burn")
        .add_attribute("token_id", token_id)
        .add_attribute("burner", info.sender))
}

// --- Query Helpers ---

fn list_tokens(
    deps: Deps,
    start_after: Option<String>,
    limit: Option<u32>,
) -> StdResult<Vec<TokenInfo>> {
    let limit = limit.unwrap_or(50).min(100) as usize;
    let start = start_after.map(|id| id.into_bytes());

    TOKENS
        .range(deps.storage, start, None, cosmwasm_std::Order::Ascending)
        .take(limit)
        .map(|item| {
            let (_, token) = item?;
            Ok(token)
        })
        .collect()
}

fn tokens_by_owner(
    deps: Deps,
    owner: String,
    start_after: Option<String>,
    limit: Option<u32>,
) -> StdResult<Vec<TokenInfo>> {
    let owner_addr = deps.api.addr_validate(&owner)?;
    let limit = limit.unwrap_or(50).min(100) as usize;

    // Esta es una implementación simple - en producción usarías un index
    TOKENS
        .range(deps.storage, None, None, cosmwasm_std::Order::Ascending)
        .filter(|item| {
            if let Ok((_, token)) = item {
                token.owner == owner_addr
            } else {
                false
            }
        })
        .take(limit)
        .map(|item| {
            let (_, token) = item?;
            Ok(token)
        })
        .collect()
}
